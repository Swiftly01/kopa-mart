import { useMemo, useState } from "react";
import { ListChecks, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { LODGE_LIMITS, RULE_SUGGESTIONS } from "@/constant/familyHouse";
import useLodgeActions from "@/hooks/family-house/mutations/useLodgeActions";
import appToast from "@/lib/appToast";
import { cn } from "@/lib/utils/utils";
import type { HouseRule, HouseRuleLevel, Lodge, LodgeMeta } from "@/types/familyHouse";
import SectionCard from "../common/SectionCard";
import { onActionError } from "../common/useServerErrors";
import StepFooter from "./StepFooter";

const LEVELS: { value: HouseRuleLevel; label: string; tone: string }[] = [
  { value: "encouraged", label: "Encouraged", tone: "bg-success/15 text-success" },
  { value: "strict", label: "Strict rule", tone: "bg-destructive/15 text-destructive" },
  { value: "info", label: "Info", tone: "bg-secondary text-secondary-foreground" },
];

// Step 4: which utilities the lodge really has, and the house rules.
// Both lists are sent whole: the API replaces what is stored.
export default function AmenitiesRulesStep({
  lodge,
  meta,
  onBack,
  onNext,
}: {
  lodge: Lodge;
  meta: LodgeMeta | undefined;
  onBack: () => void;
  onNext: () => void;
}) {
  const { update } = useLodgeActions();
  const presets = meta?.amenityPresets ?? [];
  const presetCodes = useMemo(() => new Set(presets.map((p) => p.code)), [presets]);

  const [selected, setSelected] = useState<string[]>(() => lodge.amenities.map((a) => a.code));
  const [custom, setCustom] = useState("");
  const [rules, setRules] = useState<HouseRule[]>(lodge.houseRules);

  const customAmenities = selected.filter((code) => !presetCodes.has(code));
  const toggle = (code: string) =>
    setSelected((cur) => (cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code]));

  const addCustom = () => {
    const label = custom.trim();
    if (!label || selected.includes(label)) return setCustom("");
    if (selected.length >= LODGE_LIMITS.maxAmenities) {
      return appToast({ title: `At most ${LODGE_LIMITS.maxAmenities} amenities`, variant: "destructive" });
    }
    setSelected((cur) => [...cur, label]);
    setCustom("");
  };

  const patchRule = (index: number, patch: Partial<HouseRule>) =>
    setRules((cur) => cur.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  const missingTitle = rules.some((r) => !r.title.trim());
  const suggestions = RULE_SUGGESTIONS.filter((s) => !rules.some((r) => r.title === s.title));

  const save = () => {
    if (missingTitle) {
      return appToast({ title: "Every rule needs a title", variant: "destructive" });
    }
    update.mutate(
      {
        lodgeId: lodge.id,
        payload: {
          amenities: selected,
          houseRules: rules.map((r) => ({
            title: r.title.trim(),
            enabled: r.enabled,
            level: r.level,
            ...(r.description?.trim() ? { description: r.description.trim() } : {}),
            ...(r.value?.trim() ? { value: r.value.trim() } : {}),
          })),
        },
      },
      {
        onSuccess: () => {
          appToast({ title: "Amenities & rules saved" });
          onNext();
        },
        onError: onActionError,
      },
    );
  };

  return (
    <div className="space-y-4">
      <SectionCard
        icon={ListChecks}
        title="Step 4A: Amenities & facility utilities"
        description="Tick what is fully operational and provided to lodgers."
        action={<span className="text-xs text-muted-foreground">{selected.length} active</span>}
      >
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((preset) => (
            <li key={preset.code}>
              <label
                className={cn(
                  "flex items-start gap-3 p-3 border rounded-xl cursor-pointer h-full",
                  selected.includes(preset.code) && "border-primary/50 bg-primary/5",
                )}
              >
                <Checkbox
                  checked={selected.includes(preset.code)}
                  onCheckedChange={() => toggle(preset.code)}
                  className="mt-0.5"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{preset.label}</span>
                  {preset.description && (
                    <span className="block text-xs text-muted-foreground">{preset.description}</span>
                  )}
                </span>
              </label>
            </li>
          ))}
          {customAmenities.map((label) => (
            <li key={label}>
              <div className="flex items-center justify-between h-full gap-2 p-3 border rounded-xl border-primary/50 bg-primary/5">
                <span className="text-sm font-medium">{label}</span>
                <button type="button" aria-label={`Remove ${label}`} onClick={() => toggle(label)}>
                  <Trash2 className="size-4 text-destructive" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex gap-2 mt-3">
          <Input
            value={custom}
            maxLength={100}
            placeholder="Add custom amenity (e.g. Table Tennis Board)"
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
          />
          <Button type="button" onClick={addCustom} disabled={!custom.trim()}>
            <Plus /> Add
          </Button>
        </div>
      </SectionCard>

      <SectionCard
        title="Step 4B: House rules, routines & living guidelines"
        description="Sets fellowship harmony, spiritual routine and curfews."
        action={
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={rules.length >= LODGE_LIMITS.maxRules}
            onClick={() => setRules((cur) => [...cur, { title: "", enabled: true, level: "info", value: "", description: "" }])}
          >
            <Plus /> Add rule
          </Button>
        }
      >
        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {suggestions.map((s) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setRules((cur) => [...cur, s])}
                className="px-2.5 py-1 text-xs rounded-full bg-secondary hover:bg-secondary/70"
              >
                + {s.title}
              </button>
            ))}
          </div>
        )}

        {rules.length === 0 && (
          <p className="py-6 text-sm text-center text-muted-foreground">No rules yet. Add one or tap a suggestion.</p>
        )}

        <ul className="grid gap-3 md:grid-cols-2">
          {rules.map((rule, index) => (
            <li key={index} className="p-3 space-y-2 border rounded-xl">
              <div className="flex items-center gap-2">
                <Input value={rule.title} maxLength={100} placeholder="Rule title" aria-label="Rule title" onChange={(e) => patchRule(index, { title: e.target.value })} />
                <Switch checked={rule.enabled} onCheckedChange={(enabled) => patchRule(index, { enabled })} aria-label="Rule active" />
                <button type="button" aria-label="Remove rule" onClick={() => setRules((cur) => cur.filter((_, i) => i !== index))}>
                  <Trash2 className="size-4 text-destructive" />
                </button>
              </div>
              <Input value={rule.description ?? ""} placeholder="Short description" aria-label="Rule description" onChange={(e) => patchRule(index, { description: e.target.value })} />
              <div className="flex gap-2">
                <Input value={rule.value ?? ""} placeholder="Time / value e.g. 09:00 PM Prompt" aria-label="Rule value" onChange={(e) => patchRule(index, { value: e.target.value })} />
                <div className="flex gap-1 shrink-0">
                  {LEVELS.map((l) => (
                    <button
                      key={l.value}
                      type="button"
                      onClick={() => patchRule(index, { level: l.value })}
                      className={cn(
                        "px-2 text-[11px] rounded-md border",
                        rule.level === l.value ? cn(l.tone, "border-transparent font-semibold") : "text-muted-foreground",
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>

        {missingTitle && <p className="mt-2 text-xs text-destructive">Every rule needs a title.</p>}

        <StepFooter
          step={4}
          onBack={onBack}
          onContinue={save}
          isSaving={update.isPending}
          continueLabel="Save & continue to step 5"
        />
      </SectionCard>
    </div>
  );
}
