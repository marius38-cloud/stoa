import { OnboardingWizard } from "./OnboardingWizard";

export default function OnboardingPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-paper px-6 py-10">
      <div className="mx-auto w-full max-w-sm flex-1">
        <OnboardingWizard />
      </div>
    </div>
  );
}
