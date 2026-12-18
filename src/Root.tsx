import React from 'react';
import { Composition } from 'remotion';
import { Video, calculateTotalFrames } from './Video';
import { layout } from './tokens';
import { sampleVideo } from './data/sample-scenes';
import { lwaiVideoV2 } from './data/lwai-video-v2';
import { welcomeToAiLeaderAdvanced } from './data/welcome-to-ai-leader-advanced';
import { advancedPromptingIntro } from './data/advanced-prompting-intro';
import { iterativePrompting } from './data/iterative-prompting';
import { askingForOptions } from './data/asking-for-options';
import { chainOfThought } from './data/chain-of-thought';
import { fewShotPrompting } from './data/few-shot-prompting';
import { templateGallery } from './data/template-gallery';
import { copilot } from './data/copilot';
import { gptThinkingPro } from './data/gpt-thinking-pro';
import { whyPromptingMatters } from './data/why-prompting-matters';
import { geminiInDocs } from './data/gemini-in-docs';
import { chatGPTInExcel } from './data/chatgpt-in-excel';
import { chatGPTInSheet } from './data/chatgpt-in-sheet';
import { geminiInSheet } from './data/gemini-in-sheet';
import { chatGPTImage } from './data/chatgpt-image';
import { gemini } from './data/gemini';
import { aiVideoIntro } from './data/ai-video-intro';
import { claudeModels } from './data/claude-models';
import { claudeModelsV2 } from './data/claude-models-v2';
import { chatGPTVoice } from './data/chatgpt-voice';
import { chatGPTForWriting } from './data/chatgpt-for-writing';
import { geminiLive } from './data/gemini-live';
import { geminiScreenSharing } from './data/gemini-screen-sharing';
import { copilotVoice } from './data/copilot-voice';
import { copilotNotebook } from './data/copilot-notebook';
import { copilotNotebookLarry } from './data/copilot-notebook-larry';
import { copilotScheduledPrompt } from './data/copilot-scheduled-prompt';
import { copilotMeetings } from './data/copilot-meetings';
import { copilotAgentToStudio } from './data/copilot-agent-to-studio';
import { copilotStudioAutonomy } from './data/copilot-studio-autonomy';
import { chatGPTInPowerPoint } from './data/chatgpt-in-powerpoint';
import { coworkScheduledTasks } from './data/cowork-scheduled-tasks';
import { promptingFrontierModels } from './data/prompting-frontier-models';
import { chatgptLiveVideo } from './data/chatgpt-live-video';
import { copilotAgents } from './data/copilot-agents';
import { copilotAgentsLarry } from './data/copilot-agents-larry';
import { customGPTs } from './data/custom-gpts';
import { promptingGptOpusFable } from './data/prompting-gpt-opus-fable';
import { gptAdvancedModels } from './data/gpt-advanced-models';
import { chatGPTTasks } from './data/chatgpt-tasks';
import { claudeDesign } from './data/claude-design';
import { copilotInWord } from './data/copilot-in-word';
import { copilotInPowerPoint } from './data/copilot-in-powerpoint';
import { copilotInPowerPointV2 } from './data/copilot-in-powerpoint-v2';
import { notebookLMDataAnalysis } from './data/notebooklm-data-analysis';
import { copilotInExcel } from './data/copilot-in-excel';
import { geminiVideoGeneration } from './data/gemini-video-generation';
import { judgingAi } from './data/judging-ai';
import { failureModes } from './data/failure-modes';
import { draftCheck } from './data/draft-check';
import { personalizationPart1 } from './data/personalization-part1';
import { personalizationPart2 } from './data/personalization-part2';
import { geminiPersonalIntelligence } from './data/gemini-personal-intelligence';
import { chatGPTCustomInstructions } from './data/chatgpt-custom-instructions';
import { claudeInstructions } from './data/claude-instructions';
import { copilotInstructions } from './data/copilot-instructions';
import { aiMemory } from './data/ai-memory';
import { aiSkills } from './data/ai-skills';
import { skills } from './data/skills';
import { AiFluency, AI_FLUENCY_DURATION_S, AI_FLUENCY_TITLE_FRAMES } from './compositions/AiFluency';
import { AiAgentic, AI_AGENTIC_DURATION_S, AI_AGENTIC_TITLE_FRAMES } from './compositions/AiAgentic';
import { ChoosingWork, CHOOSING_WORK_DURATION_S, CHOOSING_WORK_TITLE_FRAMES } from './compositions/ChoosingWork';
import { AutonomyDial, AUTONOMY_DIAL_DURATION_S, AUTONOMY_DIAL_TITLE_FRAMES } from './compositions/AutonomyDial';
import { SmallestAgent, SMALLEST_AGENT_DURATION_S, SMALLEST_AGENT_VO_FROM } from './compositions/SmallestAgent';
import { AdvancedModelsChatGPT, ADVANCED_MODELS_DURATION_S, ADVANCED_MODELS_TITLE_FRAMES } from './compositions/AdvancedModelsChatGPT';
import { workContext } from './data/work-context';
import { workspaceStudioSkills } from './data/workspace-studio-skills';
import { ClaudeSkills, CLAUDE_SKILLS_DURATION_S, CLAUDE_SKILLS_TITLE_FRAMES } from './compositions/ClaudeSkills';
import { whatIsGenerativeAi } from './data/what-is-generative-ai';
import { aiLandscape } from './data/ai-landscape';
import { chatGPTDeepResearch } from './data/chatgpt-deep-research';
import { chatGPTWebSearch } from './data/chatgpt-websearch';
import { aiRisks } from './data/ai-risks';
import { copilotWorkIq } from './data/copilot-work-iq';
import { copilotSkills } from './data/copilot-skills';
import { copilotResearcher } from './data/copilot-researcher';
import { chatGPTPlugins } from './data/chatgpt-plugins';
import { videoDataSchema } from './scenes/schemas';
import { copilotModelPicker } from './data/copilot-model-picker';
import { geminiV2 } from './data/gemini-v2';
import { claudeModelsV3 } from './data/claude-models-v3';
import { claudeOverview } from './data/claude-overview';
import { promptingArtifactChatGPT } from './data/prompting-artifact-chatgpt';
import { copilotStudioTestInspectImprove } from './data/copilot-studio-test-inspect-improve';
import { agentToAgenticSystem } from './data/agent-to-agentic-system';
import { AgentToAgenticSystem, AGENT_TO_AGENTIC_DURATION_S, AGENT_TO_AGENTIC_TITLE_FRAMES } from './compositions/AgentToAgenticSystem';
import { copilotStudioEvaluation } from './data/copilot-studio-evaluation';
import { CopilotStudioEvaluation, COPILOT_STUDIO_EVALUATION_DURATION_S, COPILOT_STUDIO_EVALUATION_TITLE_FRAMES } from './compositions/CopilotStudioEvaluation';
import { skillsWorkflows } from './data/skills-workflows';
import { ChatGPTSkills, CHATGPT_SKILLS_DURATION_S, CHATGPT_SKILLS_TITLE_FRAMES } from './compositions/ChatGPTSkills';
import { CopilotAgents, COPILOT_AGENTS_DURATION_S, COPILOT_AGENTS_TITLE_FRAMES } from './compositions/CopilotAgents';
import { ChatGPTProjects, CHATGPT_PROJECTS_DURATION_S, CHATGPT_PROJECTS_TITLE_FRAMES } from './compositions/ChatGPTProjects';
import { GeminiSkills, GEMINI_SKILLS_DURATION_S, GEMINI_SKILLS_TITLE_FRAMES } from './compositions/GeminiSkills';
import {
  ClaudeScheduledTasks,
  CLAUDE_SCHEDULED_TASKS_DURATION_S,
  CLAUDE_SCHEDULED_TASKS_TITLE_FRAMES,
} from './compositions/ClaudeScheduledTasks';
import { ReusableAssistants, REUSABLE_ASSISTANTS_DURATION_S, REUSABLE_ASSISTANTS_TITLE_FRAMES } from './compositions/ReusableAssistants';
import { AiAutomation, AI_AUTOMATION_DURATION_S, AI_AUTOMATION_TITLE_FRAMES } from './compositions/AiAutomation';
import { GeminiScheduledActions, GEMINI_SCHEDULED_DURATION_S, GEMINI_SCHEDULED_TITLE_FRAMES } from './compositions/GeminiScheduledActions';
import { ConsensusAi, CONSENSUS_DURATION_S, CONSENSUS_TITLE_FRAMES } from './compositions/ConsensusAi';
import { DeepResearch, DEEP_RESEARCH_DURATION_S, DEEP_RESEARCH_TITLE_FRAMES } from './compositions/DeepResearch';
import { GeminiNotebookResearch, GEMINI_NOTEBOOK_RESEARCH_DURATION_S, GEMINI_NOTEBOOK_RESEARCH_TITLE_FRAMES } from './compositions/GeminiNotebookResearch';
import { VibeCoding, VIBE_CODING_DURATION_S, VIBE_CODING_TITLE_FRAMES } from './compositions/VibeCoding';
import { ClaudeGmail, CLAUDE_GMAIL_DURATION_S, CLAUDE_GMAIL_TITLE_FRAMES } from './compositions/ClaudeGmail';
import { aiEmail } from './data/ai-email';
import { AiEmail, AI_EMAIL_DURATION_S, AI_EMAIL_TITLE_FRAMES } from './compositions/AiEmail';
import { ChatGPTSites, CHATGPT_SITES_DURATION_S, CHATGPT_SITES_TITLE_FRAMES } from './compositions/ChatGPTSites';
import { ClaudeDesignProposal, CLAUDE_DESIGN_PROPOSAL_DURATION_S, CLAUDE_DESIGN_PROPOSAL_TITLE_FRAMES } from './compositions/ClaudeDesignProposal';
import { LovableDemo, LOVABLE_DEMO_DURATION_S, LOVABLE_DEMO_TITLE_FRAMES } from './compositions/LovableDemo';
import { ClaudeMotion, CLAUDE_MOTION_DURATION_S, CLAUDE_MOTION_TITLE_FRAMES } from './compositions/ClaudeMotion';
import { ClaudeSlides, CLAUDE_SLIDES_DURATION_S, CLAUDE_SLIDES_TITLE_FRAMES } from './compositions/ClaudeSlides';
import { ChatGPTSlides, CHATGPT_SLIDES_DURATION_S, CHATGPT_SLIDES_TITLE_FRAMES } from './compositions/ChatGPTSlides';
import { AiStrategy, AI_STRATEGY_DURATION_S, AI_STRATEGY_TITLE_FRAMES } from './compositions/AiStrategy';
import { AiNativeOrg, AI_NATIVE_ORG_DURATION_S, AI_NATIVE_ORG_TITLE_FRAMES } from './compositions/AiNativeOrg';
import { AiChange, AI_CHANGE_DURATION_S, AI_CHANGE_TITLE_FRAMES } from './compositions/AiChange';
import {
  CopilotPersonalization,
  COPILOT_PERSONALIZATION_DURATION_S,
  COPILOT_PERSONALIZATION_TITLE_FRAMES,
} from './compositions/CopilotPersonalization';
import { modelLandscape } from './data/model-landscape';
import { ModelLandscape, MODEL_LANDSCAPE_DURATION_S, MODEL_LANDSCAPE_TITLE_FRAMES } from './compositions/ModelLandscape';
import { ZoomAi, ZOOM_AI_DURATION_S, ZOOM_AI_TITLE_FRAMES } from './compositions/ZoomAi';
import { PromptingWithArtifacts, PWA_DURATION_S, PWA_TITLE_FRAMES } from './compositions/PromptingWithArtifacts';
import { CodoPromptFramework, CODO_DURATION_S, CODO_TITLE_FRAMES } from './compositions/CodoPromptFramework';
import { GeminiModels, GEMINI_MODELS_DURATION_S, GEMINI_MODELS_TITLE_FRAMES } from './compositions/GeminiModels';
import { OverFramework, OVER_FRAMEWORK_DURATION_S, OVER_FRAMEWORK_TITLE_FRAMES } from './compositions/OverFramework';
import { CopilotCoworkApp, COPILOT_COWORK_APP_DURATION_S, COPILOT_COWORK_APP_TITLE_FRAMES } from './compositions/CopilotCoworkApp';
import { MultimodalAi, MULTIMODAL_AI_DURATION_S, MULTIMODAL_AI_TITLE_FRAMES } from './compositions/MultimodalAi';
import { AiForWriting, AI_FOR_WRITING_DURATION_S, AI_FOR_WRITING_TITLE_FRAMES } from './compositions/AiForWriting';
import { AiDataAnalysis, AI_DATA_ANALYSIS_DURATION_S, AI_DATA_ANALYSIS_TITLE_FRAMES } from './compositions/AiDataAnalysis';
import { AiImageGeneration, AI_IMAGE_GEN_DURATION_S, AI_IMAGE_GEN_TITLE_FRAMES } from './compositions/AiImageGeneration';
import { GeminiAttachFiles, GEMINI_ATTACH_DURATION_S, GEMINI_ATTACH_TITLE_FRAMES } from './compositions/GeminiAttachFiles';
import { AdvancedModelsIntro, ADVANCED_MODELS_INTRO_DURATION_S, ADVANCED_MODELS_INTRO_TITLE_FRAMES } from './compositions/AdvancedModelsIntro';
import { AiVoiceDictation, AI_VOICE_DICTATION_DURATION_S, AI_VOICE_DICTATION_TITLE_FRAMES } from './compositions/AiVoiceDictation';
import { CopilotFileUpload, COPILOT_FILE_UPLOAD_DURATION_S, COPILOT_FILE_UPLOAD_TITLE_FRAMES } from './compositions/CopilotFileUpload';
import { MindsetShifts, MINDSET_SHIFTS_DURATION_S, MINDSET_SHIFTS_TITLE_FRAMES } from './compositions/MindsetShifts';
import { TasksNotTools, TASKS_NOT_TOOLS_DURATION_S, TASKS_NOT_TOOLS_TITLE_FRAMES } from './compositions/TasksNotTools';
import { AiPresentations, AI_PRESENTATIONS_DURATION_S, AI_PRESENTATIONS_TITLE_FRAMES } from './compositions/AiPresentations';
import { DesigningWorkflow, DESIGNING_WORKFLOW_DURATION_S, DESIGNING_WORKFLOW_TITLE_FRAMES } from './compositions/DesigningWorkflow';
import { AiMeetingAssistants, AI_MEETING_ASSISTANTS_DURATION_S, AI_MEETING_ASSISTANTS_TITLE_FRAMES } from './compositions/AiMeetingAssistants';
import { ClaudeProjects, CLAUDE_PROJECTS_DURATION_S, CLAUDE_PROJECTS_TITLE_FRAMES } from './compositions/ClaudeProjects';
import { GeminiDeepResearch, GEMINI_DEEP_RESEARCH_DURATION_S, GEMINI_DEEP_RESEARCH_TITLE_FRAMES } from './compositions/GeminiDeepResearch';
import { GeminiNotebooks, GEMINI_NOTEBOOKS_DURATION_S, GEMINI_NOTEBOOKS_TITLE_FRAMES } from './compositions/GeminiNotebooks';
import { ChatGPTImagesDeck, CHATGPT_IMAGES_DECK_DURATION_S, CHATGPT_IMAGES_DECK_TITLE_FRAMES } from './compositions/ChatGPTImagesDeck';
import { ClaudeResearch, CLAUDE_RESEARCH_DURATION_S, CLAUDE_RESEARCH_TITLE_FRAMES } from './compositions/ClaudeResearch';
import { geminiInMeet } from './data/gemini-in-meet';
import { GeminiPresentations, GEMINI_PRESENTATIONS_FRAMES } from './compositions/GeminiPresentations';
import { ClaudeMeetings, CLAUDE_MEETINGS_DURATION_S, CLAUDE_MEETINGS_TITLE_FRAMES } from './compositions/ClaudeMeetings';
import { GeminiNanoBanana, GEMINI_NANO_BANANA_DURATION_S, GEMINI_NANO_BANANA_TITLE_FRAMES } from './compositions/GeminiNanoBanana';
import { ChatGPTEmail, CHATGPT_EMAIL_DURATION_S, CHATGPT_EMAIL_TITLE_FRAMES } from './compositions/ChatGPTEmail';
import { ChatGPTEmailOutlook, CHATGPT_EMAIL_OUTLOOK_DURATION_S, CHATGPT_EMAIL_OUTLOOK_TITLE_FRAMES } from './compositions/ChatGPTEmailOutlook';
import { HeygenAvatars, HEYGEN_AVATARS_DURATION_S, HEYGEN_AVATARS_TITLE_FRAMES } from './compositions/HeygenAvatars';
import { geminiInGmail } from './data/gemini-in-gmail';
import { GeminiInGmail, GEMINI_GMAIL_DURATION_S, GEMINI_GMAIL_TITLE_FRAMES } from './compositions/GeminiInGmail';
import { KitShowcase, KIT_SHOWCASE_DURATION_S } from './compositions/KitShowcase';
import { ChatGPTPlatformOverview, CGPT_DURATION_S, CGPT_TITLE_FRAMES } from './compositions/ChatGPTPlatformOverview';

// Register one composition per video you want to render.
// To create a new video, copy this block and pass in different scene data.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Copilot"
        component={Video}
        durationInFrames={calculateTotalFrames(copilot.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilot}
      />
      <Composition
        id="LwaiVideo"
        component={Video}
        durationInFrames={calculateTotalFrames(sampleVideo.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={sampleVideo}
      />
      <Composition
        id="LwaiVideoV2"
        component={Video}
        durationInFrames={calculateTotalFrames(lwaiVideoV2.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={lwaiVideoV2}
      />
      <Composition
        id="WelcomeToAiLeaderAdvanced"
        component={Video}
        durationInFrames={calculateTotalFrames(welcomeToAiLeaderAdvanced.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={welcomeToAiLeaderAdvanced}
      />
      <Composition
        id="AdvancedPromptingIntro"
        component={Video}
        durationInFrames={calculateTotalFrames(advancedPromptingIntro.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={advancedPromptingIntro}
      />
      <Composition
        id="IterativePrompting"
        component={Video}
        durationInFrames={calculateTotalFrames(iterativePrompting.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={iterativePrompting}
      />
      <Composition
        id="AskingForOptions"
        component={Video}
        durationInFrames={calculateTotalFrames(askingForOptions.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={askingForOptions}
      />
      <Composition
        id="ChainOfThought"
        component={Video}
        durationInFrames={calculateTotalFrames(chainOfThought.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chainOfThought}
      />
      <Composition
        id="FewShotPrompting"
        component={Video}
        durationInFrames={calculateTotalFrames(fewShotPrompting.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={fewShotPrompting}
      />
      <Composition
        id="TemplateGallery"
        component={Video}
        durationInFrames={calculateTotalFrames(templateGallery.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={templateGallery}
      />
      <Composition
        id="GPTThinkingPro"
        component={Video}
        durationInFrames={calculateTotalFrames(gptThinkingPro.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={gptThinkingPro}
      />
      <Composition
        id="WhyPromptingMatters"
        component={Video}
        durationInFrames={calculateTotalFrames(whyPromptingMatters.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={whyPromptingMatters}
      />
      <Composition
        id="GeminiInDocs"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiInDocs.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiInDocs}
      />
      <Composition
        id="ChatGPTInExcel"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTInExcel.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTInExcel}
      />
      <Composition
        id="CoworkScheduledTasks"
        component={Video}
        durationInFrames={calculateTotalFrames(coworkScheduledTasks.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={coworkScheduledTasks}
      />
      <Composition
        id="ChatGPTInSheet"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTInSheet.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTInSheet}
      />
      <Composition
        id="GeminiInSheet"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiInSheet.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiInSheet}
      />
      <Composition
        id="ChatGPTImage"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTImage.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTImage}
      />
      <Composition
        id="Gemini"
        component={Video}
        durationInFrames={calculateTotalFrames(gemini.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={gemini}
      />
      <Composition
        id="AiVideoIntro"
        component={Video}
        durationInFrames={calculateTotalFrames(aiVideoIntro.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={aiVideoIntro}
      />
      <Composition
        id="GeminiModels"
        component={GeminiModels}
        durationInFrames={GEMINI_MODELS_TITLE_FRAMES + Math.ceil(GEMINI_MODELS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiLive"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiLive.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiLive}
      />
      <Composition
        id="GeminiScreenSharing"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiScreenSharing.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiScreenSharing}
      />
      <Composition
        id="ClaudeModels"
        component={Video}
        durationInFrames={calculateTotalFrames(claudeModels.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={claudeModels}
      />
      <Composition
        id="ClaudeModelsV2"
        component={Video}
        durationInFrames={calculateTotalFrames(claudeModelsV2.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={claudeModelsV2}
      />
      <Composition
        id="CopilotVoice"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotVoice.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotVoice}
      />
      <Composition
        id="ChatGPTVoice"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTVoice.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTVoice}
      />
      <Composition
        id="ChatGPTForWriting"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTForWriting.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTForWriting}
      />
      <Composition
        id="CopilotNotebook"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotNotebook.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotNotebook}
      />
      <Composition
        id="CopilotNotebookLarry"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotNotebookLarry.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotNotebookLarry}
      />
      <Composition
        id="CopilotScheduledPrompt"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotScheduledPrompt.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotScheduledPrompt}
      />
      <Composition
        id="CopilotMeetings"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotMeetings.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotMeetings}
      />
      <Composition
        id="CopilotAgentToStudio"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotAgentToStudio.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotAgentToStudio}
      />
      <Composition
        id="CopilotStudioAutonomy"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotStudioAutonomy.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotStudioAutonomy}
      />
      <Composition
        id="ChatGPTInPowerPoint"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTInPowerPoint.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTInPowerPoint}
      />
      <Composition
        id="PromptingFrontierModels"
        component={Video}
        durationInFrames={calculateTotalFrames(promptingFrontierModels.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={promptingFrontierModels}
      />
      <Composition
        id="PromptingGptOpusFable"
        component={Video}
        durationInFrames={calculateTotalFrames(promptingGptOpusFable.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={promptingGptOpusFable}
      />
      <Composition
        id="Skills"
        component={Video}
        durationInFrames={calculateTotalFrames(skills.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={skills}
      />
      <Composition
        id="ChatGPTLiveVideo"
        component={Video}
        durationInFrames={calculateTotalFrames(chatgptLiveVideo.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatgptLiveVideo}
      />
      <Composition
        id="CopilotAgentsLarry"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotAgentsLarry.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotAgentsLarry}
      />
      <Composition
        id="CopilotAgents"
        component={CopilotAgents}
        durationInFrames={COPILOT_AGENTS_TITLE_FRAMES + Math.ceil(COPILOT_AGENTS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CustomGPTs"
        component={Video}
        durationInFrames={calculateTotalFrames(customGPTs.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={customGPTs}
      />
      <Composition
        id="ChatGPTProjects"
        component={ChatGPTProjects}
        durationInFrames={CHATGPT_PROJECTS_TITLE_FRAMES + Math.ceil(CHATGPT_PROJECTS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GPTAdvancedModels"
        component={Video}
        durationInFrames={calculateTotalFrames(gptAdvancedModels.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={gptAdvancedModels}
      />
      <Composition
        id="ChatGPTTasks"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTTasks.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTTasks}
      />
      <Composition
        id="ClaudeDesign"
        component={Video}
        durationInFrames={calculateTotalFrames(claudeDesign.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={claudeDesign}
      />
      <Composition
        id="CopilotInWord"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotInWord.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotInWord}
      />
      <Composition
        id="CopilotInPowerPointV2"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotInPowerPointV2.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotInPowerPointV2}
      />
      <Composition
        id="CopilotInPowerPoint"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotInPowerPoint.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotInPowerPoint}
      />
      <Composition
        id="NotebookLMDataAnalysis"
        component={Video}
        durationInFrames={calculateTotalFrames(notebookLMDataAnalysis.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={notebookLMDataAnalysis}
      />
      <Composition
        id="CopilotInExcel"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotInExcel.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotInExcel}
      />
      <Composition
        id="GeminiVideoGeneration"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiVideoGeneration.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiVideoGeneration}
      />
      <Composition
        id="JudgingAi"
        component={Video}
        durationInFrames={calculateTotalFrames(judgingAi.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={judgingAi}
      />
      <Composition
        id="FailureModes"
        component={Video}
        durationInFrames={calculateTotalFrames(failureModes.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={failureModes}
      />
      <Composition
        id="DraftCheck"
        component={Video}
        durationInFrames={calculateTotalFrames(draftCheck.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={draftCheck}
      />
      <Composition
        id="PersonalizationPart1"
        component={Video}
        durationInFrames={calculateTotalFrames(personalizationPart1.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={personalizationPart1}
      />
      <Composition
        id="PersonalizationPart2"
        component={Video}
        durationInFrames={calculateTotalFrames(personalizationPart2.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={personalizationPart2}
      />
      <Composition
        id="GeminiPersonalIntelligence"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiPersonalIntelligence.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiPersonalIntelligence}
      />
      <Composition
        id="ChatGPTCustomInstructions"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTCustomInstructions.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTCustomInstructions}
      />
      <Composition
        id="ClaudeInstructions"
        component={Video}
        durationInFrames={calculateTotalFrames(claudeInstructions.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={claudeInstructions}
      />
      <Composition
        id="CopilotInstructions"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotInstructions.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotInstructions}
      />
      <Composition
        id="AiFluency"
        component={AiFluency}
        durationInFrames={AI_FLUENCY_TITLE_FRAMES + Math.ceil(AI_FLUENCY_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiAgentic"
        component={AiAgentic}
        durationInFrames={AI_AGENTIC_TITLE_FRAMES + Math.ceil(AI_AGENTIC_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChoosingWork"
        component={ChoosingWork}
        durationInFrames={CHOOSING_WORK_TITLE_FRAMES + Math.ceil(CHOOSING_WORK_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AutonomyDial"
        component={AutonomyDial}
        durationInFrames={AUTONOMY_DIAL_TITLE_FRAMES + Math.ceil(AUTONOMY_DIAL_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="SmallestAgent"
        component={SmallestAgent}
        durationInFrames={SMALLEST_AGENT_VO_FROM + Math.ceil(SMALLEST_AGENT_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AdvancedModelsChatGPT"
        component={AdvancedModelsChatGPT}
        durationInFrames={ADVANCED_MODELS_TITLE_FRAMES + Math.ceil(ADVANCED_MODELS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiMemory"
        component={Video}
        durationInFrames={calculateTotalFrames(aiMemory.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={aiMemory}
      />
      <Composition
        id="AiSkills"
        component={Video}
        durationInFrames={calculateTotalFrames(aiSkills.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={aiSkills}
      />
      <Composition
        id="WorkContext"
        component={Video}
        durationInFrames={calculateTotalFrames(workContext.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={workContext}
      />
      <Composition
        id="ClaudeSkills"
        component={ClaudeSkills}
        durationInFrames={CLAUDE_SKILLS_TITLE_FRAMES + Math.ceil(CLAUDE_SKILLS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="WorkspaceStudioSkills"
        component={Video}
        durationInFrames={calculateTotalFrames(workspaceStudioSkills.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={workspaceStudioSkills}
      />
      <Composition
        id="WhatIsGenerativeAi"
        component={Video}
        durationInFrames={calculateTotalFrames(whatIsGenerativeAi.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={whatIsGenerativeAi}
      />
      <Composition
        id="AiLandscape"
        component={Video}
        durationInFrames={calculateTotalFrames(aiLandscape.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={aiLandscape}
      />
      <Composition
        id="ChatGPTDeepResearch"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTDeepResearch.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTDeepResearch}
      />
      <Composition
        id="ChatGPTWebSearch"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTWebSearch.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTWebSearch}
      />
      <Composition
        id="AiRisks"
        component={Video}
        durationInFrames={calculateTotalFrames(aiRisks.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={aiRisks}
      />
      <Composition
        id="CopilotSkills"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotSkills.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotSkills}
      />
      <Composition
        id="CopilotResearcher"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotResearcher.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotResearcher}
      />
      <Composition
        id="CopilotWorkIQ"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotWorkIq.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotWorkIq}
      />
      <Composition
        id="ChatGPTPlugins"
        component={Video}
        durationInFrames={calculateTotalFrames(chatGPTPlugins.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={chatGPTPlugins}
      />
      <Composition
        id="CopilotModelPicker"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotModelPicker.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotModelPicker}
      />
      <Composition
        id="GeminiV2"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiV2.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiV2}
      />
      <Composition
        id="ClaudeModelsV3"
        component={Video}
        durationInFrames={calculateTotalFrames(claudeModelsV3.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={claudeModelsV3}
      />
      <Composition
        id="ClaudeOverview"
        component={Video}
        durationInFrames={calculateTotalFrames(claudeOverview.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={claudeOverview}
      />
      <Composition
        id="PromptingArtifactChatGPT"
        component={Video}
        durationInFrames={calculateTotalFrames(promptingArtifactChatGPT.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={promptingArtifactChatGPT}
      />
      <Composition
        id="CopilotStudioTestInspectImprove"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotStudioTestInspectImprove.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotStudioTestInspectImprove}
      />
      <Composition
        id="AgentToAgenticSystemTemplate"
        component={Video}
        durationInFrames={calculateTotalFrames(agentToAgenticSystem.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={agentToAgenticSystem}
      />
      <Composition
        id="AgentToAgenticSystem"
        component={AgentToAgenticSystem}
        durationInFrames={AGENT_TO_AGENTIC_TITLE_FRAMES + Math.round(AGENT_TO_AGENTIC_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CopilotStudioEvaluationTemplate"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotStudioEvaluation.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotStudioEvaluation}
      />
      <Composition
        id="CopilotStudioEvaluation"
        component={CopilotStudioEvaluation}
        durationInFrames={COPILOT_STUDIO_EVALUATION_TITLE_FRAMES + Math.round(COPILOT_STUDIO_EVALUATION_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="SkillsWorkflows"
        component={Video}
        durationInFrames={calculateTotalFrames(skillsWorkflows.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={skillsWorkflows}
      />
      <Composition
        id="ChatGPTSkills"
        component={ChatGPTSkills}
        durationInFrames={CHATGPT_SKILLS_TITLE_FRAMES + Math.ceil(CHATGPT_SKILLS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CopilotAgentsOriginal"
        component={Video}
        durationInFrames={calculateTotalFrames(copilotAgents.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={copilotAgents}
      />
      <Composition
        id="GeminiSkills"
        component={GeminiSkills}
        durationInFrames={GEMINI_SKILLS_TITLE_FRAMES + Math.ceil(GEMINI_SKILLS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeScheduledTasks"
        component={ClaudeScheduledTasks}
        durationInFrames={CLAUDE_SCHEDULED_TASKS_TITLE_FRAMES + Math.ceil(CLAUDE_SCHEDULED_TASKS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ReusableAssistants"
        component={ReusableAssistants}
        durationInFrames={REUSABLE_ASSISTANTS_TITLE_FRAMES + Math.ceil(REUSABLE_ASSISTANTS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiAutomation"
        component={AiAutomation}
        durationInFrames={AI_AUTOMATION_TITLE_FRAMES + Math.ceil(AI_AUTOMATION_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiScheduledActions"
        component={GeminiScheduledActions}
        durationInFrames={GEMINI_SCHEDULED_TITLE_FRAMES + Math.ceil(GEMINI_SCHEDULED_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ConsensusAi"
        component={ConsensusAi}
        durationInFrames={CONSENSUS_TITLE_FRAMES + Math.ceil(CONSENSUS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="DeepResearch"
        component={DeepResearch}
        durationInFrames={DEEP_RESEARCH_TITLE_FRAMES + Math.ceil(DEEP_RESEARCH_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiNotebookResearch"
        component={GeminiNotebookResearch}
        durationInFrames={GEMINI_NOTEBOOK_RESEARCH_TITLE_FRAMES + Math.ceil(GEMINI_NOTEBOOK_RESEARCH_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="VibeCoding"
        component={VibeCoding}
        durationInFrames={VIBE_CODING_TITLE_FRAMES + Math.ceil(VIBE_CODING_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeGmail"
        component={ClaudeGmail}
        durationInFrames={CLAUDE_GMAIL_TITLE_FRAMES + Math.ceil(CLAUDE_GMAIL_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiEmailSlides"
        component={Video}
        durationInFrames={calculateTotalFrames(aiEmail.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={aiEmail}
      />
      <Composition
        id="AiEmail"
        component={AiEmail}
        durationInFrames={AI_EMAIL_TITLE_FRAMES + Math.ceil(AI_EMAIL_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChatGPTSites"
        component={ChatGPTSites}
        durationInFrames={CHATGPT_SITES_TITLE_FRAMES + Math.ceil(CHATGPT_SITES_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeDesignProposal"
        component={ClaudeDesignProposal}
        durationInFrames={CLAUDE_DESIGN_PROPOSAL_TITLE_FRAMES + Math.ceil(CLAUDE_DESIGN_PROPOSAL_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="LovableDemo"
        component={LovableDemo}
        durationInFrames={LOVABLE_DEMO_TITLE_FRAMES + Math.ceil(LOVABLE_DEMO_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeMotion"
        component={ClaudeMotion}
        durationInFrames={CLAUDE_MOTION_TITLE_FRAMES + Math.ceil(CLAUDE_MOTION_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeSlides"
        component={ClaudeSlides}
        durationInFrames={CLAUDE_SLIDES_TITLE_FRAMES + Math.ceil(CLAUDE_SLIDES_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChatGPTSlides"
        component={ChatGPTSlides}
        durationInFrames={CHATGPT_SLIDES_TITLE_FRAMES + Math.ceil(CHATGPT_SLIDES_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiStrategy"
        component={AiStrategy}
        durationInFrames={AI_STRATEGY_TITLE_FRAMES + Math.ceil(AI_STRATEGY_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiNativeOrg"
        component={AiNativeOrg}
        durationInFrames={AI_NATIVE_ORG_TITLE_FRAMES + Math.ceil(AI_NATIVE_ORG_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiChange"
        component={AiChange}
        durationInFrames={AI_CHANGE_TITLE_FRAMES + Math.ceil(AI_CHANGE_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CopilotPersonalization"
        component={CopilotPersonalization}
        durationInFrames={COPILOT_PERSONALIZATION_TITLE_FRAMES + Math.ceil(COPILOT_PERSONALIZATION_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ModelLandscape"
        component={ModelLandscape}
        durationInFrames={MODEL_LANDSCAPE_TITLE_FRAMES + Math.ceil(MODEL_LANDSCAPE_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ModelLandscapeSlides"
        component={Video}
        durationInFrames={calculateTotalFrames(modelLandscape.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={modelLandscape}
      />
      <Composition
        id="ZoomAi"
        component={ZoomAi}
        durationInFrames={ZOOM_AI_TITLE_FRAMES + Math.ceil(ZOOM_AI_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="PromptingWithArtifacts"
        component={PromptingWithArtifacts}
        durationInFrames={PWA_TITLE_FRAMES + Math.ceil(PWA_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CodoPromptFramework"
        component={CodoPromptFramework}
        durationInFrames={CODO_TITLE_FRAMES + Math.ceil(CODO_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="OverFramework"
        component={OverFramework}
        durationInFrames={OVER_FRAMEWORK_TITLE_FRAMES + Math.ceil(OVER_FRAMEWORK_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CopilotCoworkApp"
        component={CopilotCoworkApp}
        durationInFrames={COPILOT_COWORK_APP_TITLE_FRAMES + Math.ceil(COPILOT_COWORK_APP_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="MultimodalAi"
        component={MultimodalAi}
        durationInFrames={MULTIMODAL_AI_TITLE_FRAMES + Math.ceil(MULTIMODAL_AI_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiForWriting"
        component={AiForWriting}
        durationInFrames={AI_FOR_WRITING_TITLE_FRAMES + Math.ceil(AI_FOR_WRITING_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiDataAnalysis"
        component={AiDataAnalysis}
        durationInFrames={AI_DATA_ANALYSIS_TITLE_FRAMES + Math.ceil(AI_DATA_ANALYSIS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiImageGeneration"
        component={AiImageGeneration}
        durationInFrames={AI_IMAGE_GEN_TITLE_FRAMES + Math.ceil(AI_IMAGE_GEN_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiAttachFiles"
        component={GeminiAttachFiles}
        durationInFrames={GEMINI_ATTACH_TITLE_FRAMES + Math.ceil(GEMINI_ATTACH_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AdvancedModelsIntro"
        component={AdvancedModelsIntro}
        durationInFrames={ADVANCED_MODELS_INTRO_TITLE_FRAMES + Math.ceil(ADVANCED_MODELS_INTRO_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiVoiceDictation"
        component={AiVoiceDictation}
        durationInFrames={AI_VOICE_DICTATION_TITLE_FRAMES + Math.ceil(AI_VOICE_DICTATION_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="CopilotFileUpload"
        component={CopilotFileUpload}
        durationInFrames={COPILOT_FILE_UPLOAD_TITLE_FRAMES + Math.ceil(COPILOT_FILE_UPLOAD_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="MindsetShifts"
        component={MindsetShifts}
        durationInFrames={MINDSET_SHIFTS_TITLE_FRAMES + Math.ceil(MINDSET_SHIFTS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="TasksNotTools"
        component={TasksNotTools}
        durationInFrames={TASKS_NOT_TOOLS_TITLE_FRAMES + Math.ceil(TASKS_NOT_TOOLS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiPresentations"
        component={AiPresentations}
        durationInFrames={AI_PRESENTATIONS_TITLE_FRAMES + Math.ceil(AI_PRESENTATIONS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="DesigningWorkflow"
        component={DesigningWorkflow}
        durationInFrames={DESIGNING_WORKFLOW_TITLE_FRAMES + Math.ceil(DESIGNING_WORKFLOW_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="AiMeetingAssistants"
        component={AiMeetingAssistants}
        durationInFrames={AI_MEETING_ASSISTANTS_TITLE_FRAMES + Math.ceil(AI_MEETING_ASSISTANTS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeProjects"
        component={ClaudeProjects}
        durationInFrames={CLAUDE_PROJECTS_TITLE_FRAMES + Math.ceil(CLAUDE_PROJECTS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiDeepResearch"
        component={GeminiDeepResearch}
        durationInFrames={GEMINI_DEEP_RESEARCH_TITLE_FRAMES + Math.ceil(GEMINI_DEEP_RESEARCH_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiNotebooks"
        component={GeminiNotebooks}
        durationInFrames={GEMINI_NOTEBOOKS_TITLE_FRAMES + Math.ceil(GEMINI_NOTEBOOKS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChatGPTImagesDeck"
        component={ChatGPTImagesDeck}
        durationInFrames={CHATGPT_IMAGES_DECK_TITLE_FRAMES + Math.ceil(CHATGPT_IMAGES_DECK_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeResearch"
        component={ClaudeResearch}
        durationInFrames={CLAUDE_RESEARCH_TITLE_FRAMES + Math.ceil(CLAUDE_RESEARCH_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiInMeet"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiInMeet.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiInMeet}
      />
      <Composition
        id="GeminiPresentations"
        component={GeminiPresentations}
        durationInFrames={GEMINI_PRESENTATIONS_FRAMES}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ClaudeMeetings"
        component={ClaudeMeetings}
        durationInFrames={CLAUDE_MEETINGS_TITLE_FRAMES + Math.ceil(CLAUDE_MEETINGS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiNanoBanana"
        component={GeminiNanoBanana}
        durationInFrames={GEMINI_NANO_BANANA_TITLE_FRAMES + Math.ceil(GEMINI_NANO_BANANA_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChatGPTEmail"
        component={ChatGPTEmail}
        durationInFrames={CHATGPT_EMAIL_TITLE_FRAMES + Math.ceil(CHATGPT_EMAIL_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChatGPTEmailOutlook"
        component={ChatGPTEmailOutlook}
        durationInFrames={CHATGPT_EMAIL_OUTLOOK_TITLE_FRAMES + Math.ceil(CHATGPT_EMAIL_OUTLOOK_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="HeygenAvatars"
        component={HeygenAvatars}
        durationInFrames={HEYGEN_AVATARS_TITLE_FRAMES + Math.ceil(HEYGEN_AVATARS_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="GeminiInGmailV1"
        component={Video}
        durationInFrames={calculateTotalFrames(geminiInGmail.scenes)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
        schema={videoDataSchema}
        defaultProps={geminiInGmail}
      />
      <Composition
        id="GeminiInGmail"
        component={GeminiInGmail}
        durationInFrames={GEMINI_GMAIL_TITLE_FRAMES + Math.ceil(GEMINI_GMAIL_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="KitShowcase"
        component={KitShowcase}
        durationInFrames={Math.ceil(KIT_SHOWCASE_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
      <Composition
        id="ChatGPTPlatformOverview"
        component={ChatGPTPlatformOverview}
        durationInFrames={CGPT_TITLE_FRAMES + Math.ceil(CGPT_DURATION_S * layout.fps)}
        fps={layout.fps}
        width={layout.width}
        height={layout.height}
      />
    </>
  );
};
