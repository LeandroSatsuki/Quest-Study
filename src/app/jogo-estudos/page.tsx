import type { Metadata } from "next";
import { QuestStudyV1 } from "@/components/quest-study-v1";

export const metadata: Metadata = {
  title: "Quest Study v1 | Jogo de Estudos",
  description: "Primeira versão jogável do Quest Study com trilhas, exercícios e progresso visível.",
};

export default function StudyGamePage() {
  return <QuestStudyV1 />;
}
