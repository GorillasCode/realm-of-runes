import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { usePlayer } from "@/contexts/PlayerContext";
import { CharacterSetupPage } from "@/pages/CharacterSetupPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { HistoryPage } from "@/pages/HistoryPage";
import { HuntingPlacesPage } from "@/pages/HuntingPlacesPage";
import { LocationsPage } from "@/pages/LocationsPage";
import { HuntsPage } from "@/pages/HuntsPage";
import { ItemsPage } from "@/pages/ItemsPage";
import { MonstersPage } from "@/pages/MonstersPage";
import { StartRunPage } from "@/pages/StartRunPage";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      Connecting to realm…
    </div>
  );
}

export default function App() {
  const { player, loading, error, needsCharacter } = usePlayer();

  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-4 text-center">
        <p className="text-destructive">{error}</p>
        <p className="text-sm text-muted-foreground">
          Check that the API is running and MongoDB is reachable.
        </p>
      </div>
    );
  }

  if (!player || needsCharacter) {
    return <CharacterSetupPage />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="hunts" element={<HuntsPage />} />
        <Route path="monsters" element={<MonstersPage />} />
        <Route path="hunting-places" element={<HuntingPlacesPage />} />
        <Route path="locations" element={<LocationsPage />} />
        <Route path="items" element={<ItemsPage />} />
        <Route path="runs/new" element={<StartRunPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
