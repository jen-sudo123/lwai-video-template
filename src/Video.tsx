import React from 'react';
import { Series, Sequence, Audio, OffthreadVideo, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { loadFont as loadSerif } from '@remotion/google-fonts/IBMPlexSerif';
import { loadFont as loadSans } from '@remotion/google-fonts/PublicSans';
import { VideoData } from './scenes/types';
import { SceneRenderer } from './scenes/SceneRenderer';
import { CaptionOverlay } from './CaptionOverlay';
loadSerif();
loadSans();

const ZOOM_TRANSITION = 20;
const KF_TRANSITION = 30;

type ZoomKF = { startFrame: number; scale: number; originX: number; originY: number };

export const Video: React.FC<VideoData> = ({ scenes, audioSrc, audioStartFrame, audioInserts, clipSrc, clipStartFrame, clipMuted, keywordJumps, captions }) => {
  const frame = useCurrentFrame();

  let cum = 0;
  let clipVisible = false;
  let localFrame = 0;
  let clipZoom: { scale: number; originX: number; originY: number } | undefined;
  let clipZoomKeyframes: ZoomKF[] | undefined;
  let prevZoom: typeof clipZoom;

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    if (frame >= cum && frame < cum + scene.durationInFrames) {
      clipVisible = scene.layout === 'video-clip';
      localFrame = frame - cum;
      if (scene.layout === 'video-clip') {
        clipZoom = (scene as any).clipZoom;
        clipZoomKeyframes = (scene as any).clipZoomKeyframes;
      }
      if (i > 0 && scenes[i - 1].layout === 'video-clip') {
        prevZoom = (scenes[i - 1] as any).clipZoom;
      }
      break;
    }
    cum += scene.durationInFrames;
  }

  // Clip zoom interpolation
  let currentScale: number;
  let currentOX: number;
  let currentOY: number;

  if (clipZoomKeyframes && clipZoomKeyframes.length > 0) {
    let activeIdx = 0;
    for (let i = 1; i < clipZoomKeyframes.length; i++) {
      if (clipZoomKeyframes[i].startFrame <= localFrame) activeIdx = i;
    }
    const active = clipZoomKeyframes[activeIdx];
    const prev: ZoomKF = activeIdx > 0
      ? clipZoomKeyframes[activeIdx - 1]
      : { startFrame: 0, scale: 1, originX: 50, originY: 50 };
    const t = interpolate(localFrame, [active.startFrame, active.startFrame + KF_TRANSITION], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    currentScale = prev.scale + (active.scale - prev.scale) * t;
    currentOX = prev.originX + (active.originX - prev.originX) * t;
    currentOY = prev.originY + (active.originY - prev.originY) * t;
  } else {
    const targetScale = clipZoom?.scale ?? 1;
    const targetOX = clipZoom?.originX ?? 50;
    const targetOY = clipZoom?.originY ?? 50;
    const zoomProgress = interpolate(localFrame, [0, ZOOM_TRANSITION], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const fromScale = prevZoom?.scale ?? 1;
    const fromOX = prevZoom?.originX ?? 50;
    const fromOY = prevZoom?.originY ?? 50;
    currentScale = fromScale + (targetScale - fromScale) * zoomProgress;
    currentOX = fromOX + (targetOX - fromOX) * zoomProgress;
    currentOY = fromOY + (targetOY - fromOY) * zoomProgress;
  }

  return (
    <>
      {audioSrc ? (() => {
        const inserts = [...(audioInserts ?? [])].sort((a, b) => a.cutFrame - b.cutFrame);
        let filePos = audioStartFrame ?? 0;
        let compCursor = audioStartFrame ?? 0;
        const mainSegments: Array<{ from: number; durationInFrames?: number; startFrom: number }> = [];
        for (const ins of inserts) {
          mainSegments.push({ from: compCursor, durationInFrames: ins.cutFrame - compCursor, startFrom: filePos });
          filePos += (ins.cutFrame - compCursor) + (ins.skipFrames ?? 0);
          compCursor = ins.resumeFrame;
        }
        mainSegments.push({ from: compCursor, startFrom: filePos });

        return (
          <>
            {mainSegments.map((seg, i) => (
              <Sequence key={i} from={seg.from} durationInFrames={seg.durationInFrames}>
                <Audio src={staticFile(audioSrc)} startFrom={seg.startFrom} />
              </Sequence>
            ))}
            {inserts.map((ins, i) => (
              <Sequence key={i} from={ins.from ?? ins.cutFrame}>
                <Audio src={staticFile(ins.src)} />
              </Sequence>
            ))}
          </>
        );
      })() : null}

      {clipSrc ? (
        <Sequence from={clipStartFrame ?? 0}>
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              opacity: clipVisible ? 1 : 0,
            }}
          >
            <OffthreadVideo
              src={staticFile(clipSrc)}
              muted={clipMuted ?? true}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${currentScale})`,
                transformOrigin: `${currentOX}% ${currentOY}%`,
              }}
            />
          </div>
        </Sequence>
      ) : null}

      <Series>
        {scenes.map((scene, i) => (
          <Series.Sequence
            key={i}
            durationInFrames={scene.durationInFrames}
          >
            <SceneRenderer scene={scene} hasClipLayer={!!clipSrc} />
          </Series.Sequence>
        ))}
      </Series>

      {captions && captions.length > 0 && (
        <CaptionOverlay captions={captions} />
      )}

    </>
  );
};

export const calculateTotalFrames = (scenes: VideoData['scenes']): number =>
  scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0);
