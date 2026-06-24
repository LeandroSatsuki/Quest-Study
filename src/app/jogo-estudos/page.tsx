import type { Metadata } from "next";
import { IdleStudyQuest } from "@/components/idle-study-quest";

export const metadata: Metadata = {
  title: "Idle Study Quest",
  description: "Um jogo incremental textual para estudar programação com XP, níveis e marcos.",
};

export default function JogoEstudosPage() {
  return <IdleStudyQuest />;
}
