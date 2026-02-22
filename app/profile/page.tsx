"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import ProfileForm from "@/components/profile-form";
import { profileStorage, appModeStorage } from "@/lib/storage";
import type { UserProfile } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [existing, setExisting] = useState<UserProfile | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setExisting(profileStorage.get());
  }, []);

  const handleSubmit = (profile: UserProfile) => {
    profileStorage.set(profile);
    const appMode = appModeStorage.get();
    router.push(appMode === "calm" ? "/calm" : appMode === "power" ? "/power" : "/");
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-white text-gray-900 px-5 pt-8 pb-32 max-w-sm mx-auto">
      {/* Back */}
      <motion.button
        whileTap={{ scale: 0.93 }}
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-400 mb-8 text-sm"
        aria-label="Go back"
      >
        <ArrowLeft size={16} />
        Back
      </motion.button>

      {/* Avatar */}
      <div className="flex justify-center mb-6">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
          style={{ background: "rgba(124,58,237,0.08)", border: "2px solid rgba(124,58,237,0.2)" }}
        >
          👤
        </div>
      </div>

      {/* Heading */}
      <div className="text-center mb-8">
        <h1 className="text-xl font-semibold text-gray-800">
          {existing ? "Edit Profile" : "Your Profile"}
        </h1>
        <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
          {existing
            ? "Update your name or phone number."
            : "Saved locally on your device. Never shared."}
        </p>
      </div>

      {/* Form card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
        <ProfileForm initial={existing} onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
