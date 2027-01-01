import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ImagePicker from "./ImagePicker";
import RecipientList from "./RecipientList";
import appToast from "@/lib/appToast";
import { adminCampaignService, CampaignDto } from "@/services/adminCampaignService";

const field = "w-full rounded-lg border bg-background px-3 py-2 text-sm";
const button = "rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50";

export default function CampaignForm() {
  const [form, setForm] = useState({ title: "", message: "", linkUrl: "" });
  const [imageUrl, setImageUrl] = useState("");
  const [channels, setChannels] = useState<CampaignDto["channels"]>(["push"]);
  const [audience, setAudience] = useState<"all" | "specific">("all");
  const [role, setRole] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const client = useQueryClient();
  const [confirming, setConfirming] = useState(false);

  // Shared error toast
  const onError = () => appToast({ title: "That didn't work. Check your entries and try again.", variant: "destructive" });
  const upload = useMutation({ mutationFn: adminCampaignService.uploadImage, onSuccess: setImageUrl, onError });
  const send = useMutation({
    mutationFn: adminCampaignService.send,
    onError,
    onSuccess: (result, dto) => {
      appToast({ title: dto.testOnly ? "Test sent to you" : `Campaign queued for ${result.totalQueued} users` });
      setSelected([]);
      client.invalidateQueries({ queryKey: ["campaign-recipients"] });
      setConfirming(false);
    },
  });

  const ready = form.title.trim() && form.message.trim() && channels.length > 0 && !upload.isPending && !send.isPending;
  const canSend = ready && (audience === "all" || selected.length > 0);

  const submit = (testOnly: boolean) =>
    send.mutate({ ...form, title: form.title.trim(), userIds: !testOnly && audience === "specific" ? selected : undefined, roleFilter: role || undefined, linkUrl: form.linkUrl || undefined, imageUrl: imageUrl || undefined, channels, testOnly });

  // Any edit cancels a pending confirmation
  const set = (key: keyof typeof form, value: string) => {
    setForm({ ...form, [key]: value });
    setConfirming(false);
  };

  return (
    <div className="space-y-6">
    <div className="space-y-2">
      <p className="text-sm font-medium">Audience</p>
      <div className="grid grid-cols-2 gap-2">
        {(["all", "specific"] as const).map((a) => (
          <button key={a} type="button" onClick={() => { setAudience(a); setConfirming(false); }} className={`${button} ${audience === a ? "border-primary bg-primary/10 text-primary" : ""}`}>
            {a === "all" ? "All users" : "Specific users"}
          </button>
        ))}
      </div>
      <select aria-label="Role" className={field} value={role} onChange={(e) => { setRole(e.target.value); setSelected([]); setConfirming(false); }}>
        <option value="">All roles</option>
        <option value="buyer">Buyers</option>
        <option value="seller">Sellers</option>
        <option value="admin">Admins</option>
        <option value="family_house_admin">Family house admins</option>
      </select>
      <RecipientList title={form.title.trim()} role={role} channel={channels.includes("email") ? "email" : "push"} selectable={audience === "specific"} selected={selected} onChange={setSelected} />
    </div>
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <input className={field} aria-label="Title" placeholder="Title, e.g. Happy New Year 2027!" maxLength={120} value={form.title} onChange={(e) => set("title", e.target.value)} />
        <textarea className={field} aria-label="Message" placeholder="Your message" rows={8} maxLength={3000} value={form.message} onChange={(e) => set("message", e.target.value)} />
        <input className={field} aria-label="Link" placeholder="Link (optional), https://kopamart.com" value={form.linkUrl} onChange={(e) => set("linkUrl", e.target.value)} />
        <ImagePicker imageUrl={imageUrl} uploading={upload.isPending} onPick={(file) => { upload.mutate(file); setConfirming(false); }} onRemove={() => { setImageUrl(""); setConfirming(false); }} />
        <div className="flex gap-4 text-sm">
          {(["email", "push"] as const).map((c) => (
            <label key={c} className="flex items-center gap-2">
              <input type="checkbox" checked={channels.includes(c)} onChange={() => setChannels(channels.includes(c) ? channels.filter((x) => x !== c) : [...channels, c])} />
              {c === "email" ? "Email" : "Push notification"}
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className={button} disabled={!ready} onClick={() => submit(true)}>Send test to me</button>
          <button type="button" className={`${button} bg-primary text-primary-foreground`} disabled={!canSend} onClick={() => (confirming ? submit(false) : setConfirming(true))}>
            {confirming ? "Confirm send" : "Send campaign"}
          </button>
        </div>
      </div>
      {/* Live preview */}
      <div className="h-fit overflow-hidden rounded-lg border">
        {imageUrl && <img src={imageUrl} alt="Campaign" className="w-full" />}
        <div className="space-y-2 p-4">
          <h3 className="font-bold">{form.title || "Your title"}</h3>
          <p className="whitespace-pre-line text-sm">{form.message || "Your message appears here."}</p>
        </div>
      </div>
    </div>
    </div>
  );
}
