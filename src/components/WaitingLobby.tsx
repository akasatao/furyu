"use client";

import { FitText } from "@/components/FitText";
import { ONLINE_MIN_PLAYERS, roomModeLabel } from "@/lib/constants";
import { toKanji } from "@/lib/utils";
import type { Player, ShirazuStyle, VerseMode } from "@/types/game";

function nameInitial(name: string): string {
  return [...name][0] ?? "？";
}

function RosterActions({
  name,
  playerId,
  canTransfer,
  busy,
  onKick,
  onSuperKick,
  onTransferHost,
}: {
  name: string;
  playerId: string;
  canTransfer: boolean;
  busy?: boolean;
  onKick?: (playerId: string) => void;
  onSuperKick?: (playerId: string) => void;
  onTransferHost?: (playerId: string) => void;
}) {
  if (!onKick && !onSuperKick && !onTransferHost) return null;
  return (
    <div className="flex shrink-0 flex-wrap justify-end gap-1">
      {onKick ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (window.confirm("破門しますか？")) onKick(playerId);
          }}
          className="border border-black px-2 py-1 text-xs tracking-widest hover:bg-black hover:text-white disabled:opacity-40"
        >
          破門
        </button>
      ) : null}
      {onSuperKick ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (
              window.confirm(
                "超破門しますか？ この宴が終わるまで再参加できません。",
              )
            ) {
              onSuperKick(playerId);
            }
          }}
          className="border border-black px-2 py-1 text-xs tracking-widest hover:bg-black hover:text-white disabled:opacity-40"
        >
          超破門
        </button>
      ) : null}
      {canTransfer && onTransferHost ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (window.confirm(`亭主を${name}さんに譲渡しますか？`)) {
              onTransferHost(playerId);
            }
          }}
          className="border border-black px-2 py-1 text-xs tracking-widest hover:bg-black hover:text-white disabled:opacity-40"
        >
          譲渡
        </button>
      ) : null}
    </div>
  );
}

interface WaitingLobbyProps {
  mode: VerseMode;
  theme?: string;
  shirazuStyle?: ShirazuStyle;
  kumoGakure?: boolean;
  players: Player[];
  spectators?: Player[];
  myId: string;
  maxPlayers: number;
  isHost: boolean;
  /** 観戦席。開宴も破門もできない */
  watching?: boolean;
  busy?: boolean;
  onStart: () => void;
  /** 亭主が連衆・観戦を破門する */
  onKick?: (playerId: string) => void;
  /** この宴が終わるまで再参加できない */
  onSuperKick?: (playerId: string) => void;
  /** 連衆へ亭主を渡す */
  onTransferHost?: (playerId: string) => void;
  /** ひとつ前の画面へ（部屋は退出） */
  onBack: () => void;
  /** ホームのモード選択へ */
  onLeave: () => void;
  /** 待機中に、自分だけ連衆と観戦を入れ替える */
  onSwitchSeat?: () => void;
  /** 亭主が次の一宴に No More TMC を宣言する。宣言済みなら出さない */
  onNoMoreTmc?: () => void;
  noMoreTmc?: boolean;
}

export function WaitingLobby({
  mode,
  theme = "",
  shirazuStyle = "strict",
  kumoGakure = false,
  players,
  spectators = [],
  myId,
  maxPlayers,
  isHost,
  watching = false,
  busy = false,
  onStart,
  onKick,
  onSuperKick,
  onTransferHost,
  onBack,
  onLeave,
  onSwitchSeat,
  onNoMoreTmc,
  noMoreTmc = false,
}: WaitingLobbyProps) {
  const hostName = [...players, ...spectators].find((p) => p.isHost)?.name;
  const roomFull = players.length >= maxPlayers;
  const canSwitch = watching ? !roomFull : true;
  const switchLabel = watching
    ? roomFull
      ? "定員です"
      : "連衆に加わる"
    : "観戦する";
  /** 一人のときは枠を内容に合わせ、スクロールしない */
  const rosterCount = players.length + spectators.length;
  const rosterScroll = rosterCount > 1;

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-md flex-col gap-3 md:max-w-xl md:gap-5">
      <div className="flex shrink-0 items-center justify-between gap-2 px-1">
        <button
          type="button"
          disabled={busy}
          onClick={onBack}
          className="text-sm tracking-widest text-black/45 underline-offset-4 hover:underline"
        >
          ← 戻る
        </button>
        <p className="text-sm tracking-[0.3em] text-black/50">待機の間</p>
        <span className="w-12" aria-hidden />
      </div>

      <header className="shrink-0 space-y-1.5 text-center">
        <h2 className="mx-auto w-full max-w-full px-1 text-2xl tracking-widest md:text-4xl">
          <FitText text={hostName ? `${hostName}の和室` : "和室"} minFontPx={14} />
        </h2>
        <p className="text-sm tracking-wider text-black/55">
          {roomModeLabel(mode, shirazuStyle, kumoGakure)}・{toKanji(players.length)}／
          {toKanji(maxPlayers)}人
          {watching ? "・観戦" : ""}
        </p>
        {theme.trim() ? (
          <p className="text-base tracking-[0.2em] text-black/70">
            お題：{theme.trim()}
          </p>
        ) : null}
      </header>

      <section
        className={
          rosterScroll
            ? "brush-box flex min-h-0 flex-1 flex-col p-3 md:p-5"
            : "brush-box shrink-0 p-3 md:p-5"
        }
      >
        <h3 className="mb-2 shrink-0 border-b-2 border-black pb-2 text-sm tracking-widest text-black/70 md:mb-3 md:text-base">
          連衆
        </h3>
        <ul
          className={
            rosterScroll
              ? "min-h-0 flex-1 space-y-2 overflow-x-hidden overflow-y-auto overscroll-contain md:space-y-3"
              : "space-y-2 md:space-y-3"
          }
        >
          {players.map((p) => (
            <li
              key={p.id}
              className="flex min-w-0 flex-wrap items-center gap-3 border-2 border-black px-3 py-2.5 md:px-4 md:py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-black bg-black text-sm text-white md:h-11 md:w-11 md:text-base">
                {nameInitial(p.name)}
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="min-w-0 flex-1 md:text-lg">
                  <FitText text={p.name} />
                </div>
                {p.isHost && (
                  <span className="shrink-0 border border-black px-1.5 py-0.5 text-[10px] leading-none tracking-widest">
                    亭主
                  </span>
                )}
                {p.id === myId ? (
                  <span className="shrink-0 text-xs text-black/45">（あなた）</span>
                ) : null}
              </div>
              {isHost && p.id !== myId ? (
                <RosterActions
                  name={p.name}
                  playerId={p.id}
                  canTransfer
                  busy={busy}
                  onKick={onKick}
                  onSuperKick={onSuperKick}
                  onTransferHost={onTransferHost}
                />
              ) : null}
            </li>
          ))}
          {spectators.map((p) => (
            <li
              key={p.id}
              className="flex min-w-0 flex-wrap items-center gap-3 border-2 border-black px-3 py-2.5 md:px-4 md:py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-black bg-white text-sm text-black md:h-11 md:w-11 md:text-base">
                {nameInitial(p.name)}
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="min-w-0 flex-1 md:text-lg">
                  <FitText text={p.name} />
                </div>
                {p.isHost ? (
                  <span className="shrink-0 border border-black px-1.5 py-0.5 text-[10px] leading-none tracking-widest">
                    亭主
                  </span>
                ) : null}
                <span className="shrink-0 border border-black px-1.5 py-0.5 text-[10px] leading-none tracking-widest">
                  観戦
                </span>
                {p.id === myId ? (
                  <span className="shrink-0 text-xs text-black/45">（あなた）</span>
                ) : null}
              </div>
              {isHost && p.id !== myId ? (
                <RosterActions
                  name={p.name}
                  playerId={p.id}
                  canTransfer={false}
                  busy={busy}
                  onKick={onKick}
                  onSuperKick={onSuperKick}
                  onTransferHost={onTransferHost}
                />
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {onSwitchSeat ? (
        <button
          type="button"
          disabled={busy || !canSwitch}
          onClick={onSwitchSeat}
          className="brush-btn-outline w-full shrink-0 px-4 py-3 text-base tracking-[0.25em] md:py-4 md:text-lg"
        >
          {switchLabel}
        </button>
      ) : null}

      <button
        type="button"
        disabled={!isHost || players.length < ONLINE_MIN_PLAYERS || busy}
        onClick={onStart}
        className="brush-btn w-full shrink-0 px-4 py-3 text-base tracking-[0.25em] md:py-4 md:text-lg"
      >
        {!isHost
          ? watching
            ? "開宴を待っています"
            : "亭主の開宴を待っています"
          : busy
            ? "開宴中…"
            : players.length < ONLINE_MIN_PLAYERS
              ? "連衆を待っています"
              : "開宴"}
      </button>

      {isHost && onNoMoreTmc && !noMoreTmc ? (
        <button
          type="button"
          disabled={busy}
          onClick={onNoMoreTmc}
          className="shrink-0 self-center text-xs tracking-[0.15em] text-black/40 underline-offset-4 hover:text-black/70 hover:underline disabled:opacity-40"
        >
          No More TMC
        </button>
      ) : null}

      <button
        type="button"
        disabled={busy}
        onClick={onLeave}
        className="shrink-0 text-sm tracking-widest text-black/50 underline-offset-4 hover:underline"
      >
        和室を出る
      </button>
    </div>
  );
}
