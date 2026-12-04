import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { TrafficFlowsScenario } from "./TrafficFlowsScenario";
import { CrossingSignalScenario } from "./CrossingSignalScenario";
import { FeedbackRestartScenario } from "./FeedbackRestartScenario";
import { WarningFramesPracticeScenario } from "./WarningFramesPracticeScenario";
import { CrossButtonReachableScenario } from "./CrossButtonReachableScenario";

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {
      id: "via-transitum-traffic-flows",
      typename: TrafficFlowsScenario.getTypeName(),
    },
    {
      id: "via-transitum-crossing-signal",
      typename: CrossingSignalScenario.getTypeName(),
    },
    {
      id: "via-transitum-feedback-restart",
      typename: FeedbackRestartScenario.getTypeName(),
    },
    {
      id: "via-transitum-warning-frames-practice",
      typename: WarningFramesPracticeScenario.getTypeName(),
    },
    {
      id: "via-transitum-cross-button-reachable",
      typename: CrossButtonReachableScenario.getTypeName(),
    },
  ];
}
