import type { BootstrapPlayerRequest } from "@lootlab/shared";
import { Vocation } from "@lootlab/shared";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VOCATION_OPTIONS, usePlayer } from "@/contexts/PlayerContext";
import { ApiError } from "@/services/api";

export function CharacterSetupPage() {
  const { completeSetup } = usePlayer();
  const [name, setName] = useState("");
  const [vocation, setVocation] = useState<Vocation>(Vocation.Paladin);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      const body: BootstrapPlayerRequest = {
        name: name.trim() || undefined,
        vocation,
      };
      await completeSetup(body);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not create character");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <h1 className="font-display text-4xl font-semibold text-gold">LootLab</h1>
        <p className="mt-2 text-muted-foreground">
          Forge your adventurer — level 8 start, single-slot MVP.
        </p>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-display">Create character</CardTitle>
          <CardDescription>Name and vocation set your base stats.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Aldric the Bold"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={48}
              />
            </div>
            <div className="space-y-2">
              <Label>Vocation</Label>
              <Select
                value={vocation}
                onValueChange={(v) => setVocation(v as Vocation)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VOCATION_OPTIONS.map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {err && (
              <p className="text-sm text-destructive" role="alert">
                {err}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Creating…" : "Enter the realm"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
