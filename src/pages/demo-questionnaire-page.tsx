import { useLoaderData } from "react-router-dom";

import { useScrollToTopOnMount } from "../lib/design-canvas-shared";
import {
  QuestionnaireView,
  type QuestionnaireData,
  type QuestionnaireVariant,
} from "../lib/questionnaire-shared";

function DemoQuestionnairePage({
  variant,
  nextPath,
}: {
  variant: QuestionnaireVariant;
  nextPath: string;
}) {
  useScrollToTopOnMount();
  const data = useLoaderData() as QuestionnaireData;
  return (
    <QuestionnaireView data={data} variant={variant} nextPath={nextPath} />
  );
}

export function DemoMinimalQuestionnairePage() {
  return <DemoQuestionnairePage variant="minimal" nextPath="/demo1/summary" />;
}

export function DemoBalancedQuestionnairePage() {
  return <DemoQuestionnairePage variant="balanced" nextPath="/demo1/summary" />;
}

export function DemoBoldQuestionnairePage() {
  return <DemoQuestionnairePage variant="bold" nextPath="/demo1/summary" />;
}
