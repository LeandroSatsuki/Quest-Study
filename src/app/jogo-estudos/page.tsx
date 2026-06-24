import type { Metadata } from "next";
import { IdleStudyQuest } from "@/components/idle-study-quest";

export const metadata: Metadata = {
  title: "Quest Study",
  description: "Jogo incremental textual para estudar programação com XP, níveis e missões.",
};

export default function JogoEstudosPage() {
  return <IdleStudyQuest />;
}
