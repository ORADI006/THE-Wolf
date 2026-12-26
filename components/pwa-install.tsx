"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PwaInstall() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as Navigator & { standalone?: boolean }).standalone;
    // Older installed shortcuts may still launch at /. Keep the installed app in the admin area.
    if (standalone && !window.location.pathname.startsWith("/admin")) {
      window.location.replace("/admin");
      return;
    }
    if (!window.location.pathname.startsWith("/admin")) return;
    if (window.matchMedia("(display-mode: standalone)").matches || (window.navigator as Navigator & { standalone?: boolean }).standalone) return;
    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    setIos(isIos);
    const dismissed = window.localStorage.getItem("the-wolf-admin-install-dismissed");
    if (dismissed) return;

    const timer = window.setTimeout(() => setVisible(true), 2200);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let registration: ServiceWorkerRegistration | undefined;
    let reloading = false;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((value) => {
      registration = value;
      void registration.update();
    }).catch(() => undefined);
    const interval = window.setInterval(() => { void registration?.update(); }, 120000);
    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    return () => {
      window.clearInterval(interval);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  if (!visible) return null;

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    setInstallEvent(null);
  };

  const dismiss = () => {
    setVisible(false);
    window.localStorage.setItem("the-wolf-admin-install-dismissed", "1");
  };

  return (
    <aside role="dialog" aria-label="Installer THE WOLF Admin" className="fixed bottom-4 left-4 right-4 z-[100] mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-white/15 bg-[#111]/95 p-4 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white text-lg font-black text-black">W</div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">THE WOLF Admin sur votre téléphone</p>
        <p className="mt-0.5 text-xs text-white/65">{ios ? "Touchez Partager puis « Sur l’écran d’accueil »." : "Installez votre espace d’administration sécurisé."}</p>
      </div>
      {installEvent && !ios ? <button onClick={install} className="rounded-full bg-white px-3 py-2 text-xs font-bold text-black">Installer</button> : null}
      <button onClick={dismiss} aria-label="Fermer" className="px-1 text-xl leading-none text-white/60">×</button>
    </aside>
  );
}