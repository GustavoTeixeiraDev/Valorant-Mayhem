import { AnimatePresence, motion } from "framer-motion";
import { useRun } from "@/state";
import { Hud, LightboxProvider } from "@/ui/components";
import {
  MainMenu,
  DifficultySelect,
  DraftScreen,
  PreBattle,
  ShopScreen,
  BattleScreen,
  RewardScreen,
  EventScreen,
  VictoryScreen,
  DefeatScreen,
} from "@/ui/screens";

// Fases que exibem o HUD da run (menu/dificuldade/fim ficam sem HUD).
const HUD_PHASES = new Set([
  "draft",
  "preBattle",
  "shop",
  "battle",
  "reward",
  "event",
]);

export default function App() {
  const phase = useRun((s) => s.phase);

  const screen = (() => {
    switch (phase) {
      case "menu":
        return <MainMenu />;
      case "difficulty":
        return <DifficultySelect />;
      case "draft":
        return <DraftScreen />;
      case "preBattle":
        return <PreBattle />;
      case "shop":
        return <ShopScreen />;
      case "battle":
        return <BattleScreen />;
      case "reward":
        return <RewardScreen />;
      case "event":
        return <EventScreen />;
      case "victory":
        return <VictoryScreen />;
      case "defeat":
        return <DefeatScreen />;
      default:
        return <MainMenu />;
    }
  })();

  return (
    <LightboxProvider>
      <div className="min-h-screen">
        {HUD_PHASES.has(phase) && <Hud />}
        <AnimatePresence mode="wait">
          <motion.div
            key={phase}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {screen}
          </motion.div>
        </AnimatePresence>
      </div>
    </LightboxProvider>
  );
}
