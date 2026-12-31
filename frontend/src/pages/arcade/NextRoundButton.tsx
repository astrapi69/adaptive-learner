/**
 * The button that starts another round of an arcade game (#4447). A free or
 * unlocked game restarts at once; a round paid with a ticket asks its
 * {@link TicketRound} first, which takes the next ticket.
 */

import { Button } from "@/components/ui/button";

import { useI18n } from "../../hooks/ui/useI18n";

/** What another round means after one that was paid with a ticket. */
export interface TicketRound {
  /** Whether a ticket for another round is left. */
  hasTicket: boolean;
  /** Take the next ticket; false when none was left. */
  spend: () => boolean;
  /** Leave the game for the list of games. */
  leave: () => void;
}

export interface NextRoundButtonProps {
  /** Set while the running round was paid with a ticket. */
  ticketRound?: TicketRound;
  /** Start the round. */
  onStart: () => void;
  testId: string;
}

/**
 * @example
 * <NextRoundButton onStart={restart} testId="arcade-snake-restart" />
 */
export default function NextRoundButton({
  ticketRound,
  onStart,
  testId,
}: NextRoundButtonProps) {
  const { t } = useI18n();
  const start = () => {
    if (!ticketRound || ticketRound.spend()) onStart();
    else ticketRound.leave();
  };
  const label = !ticketRound
    ? t("arcade.restart", "Restart")
    : ticketRound.hasTicket
      ? t("arcade.ticket_play", "Play one round with a ticket")
      : t("arcade.back_to_games", "Back to the games");
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={start}
      data-testid={testId}
    >
      {label}
    </Button>
  );
}
