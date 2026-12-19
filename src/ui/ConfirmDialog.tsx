import { ActionButton } from "@osdk/react-components/primitives";
import { Card, Stack } from "@awai/ui/react";

export function ConfirmDialog({
  title,
  detail,
  confirmLabel,
  onAnswer,
}: {
  title: string;
  detail: string;
  confirmLabel: string;
  onAnswer: (ok: boolean) => void;
}) {
  return (
    <div role="alertdialog" aria-modal="true" aria-label={title} className="app-scrim">
      <Card className="app-dialog">
        <Stack>
          <h2 className="awai-heading">{title}</h2>
          <p>{detail}</p>
          <div className="app-row app-row--end">
            <ActionButton variant="secondary" onClick={() => onAnswer(false)}>
              やめる
            </ActionButton>
            <ActionButton variant="primary" onClick={() => onAnswer(true)}>
              {confirmLabel}
            </ActionButton>
          </div>
        </Stack>
      </Card>
    </div>
  );
}

