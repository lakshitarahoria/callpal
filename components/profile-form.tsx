"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Phone, ArrowRight } from "lucide-react";
import type { UserProfile } from "@/lib/types";

interface ProfileFormProps {
  initial?: UserProfile | null;
  onSubmit: (profile: UserProfile) => void;
}

export default function ProfileForm({ initial, onSubmit }: ProfileFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phoneNumber ?? "");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const validate = () => {
    const errs: typeof errors = {};
    if (!name.trim() || name.trim().length < 2) errs.name = "Name must be at least 2 characters";
    if (!phone.trim() || !/^\+?[\d\s\-().]{7,}$/.test(phone.trim()))
      errs.phone = "Enter a valid phone number";
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    onSubmit({ name: name.trim(), phoneNumber: phone.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Name field */}
      <div>
        <label className="text-xs font-medium text-gray-500 block mb-2">
          Your Name
        </label>
        <div className="relative">
          <User
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="e.g. Alex Johnson"
            autoComplete="name"
            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none transition-all ${
              errors.name
                ? "bg-red-50 border-2 border-red-300 focus:border-red-400"
                : "bg-gray-50 border-2 border-gray-200 focus:border-[#7C3AED]"
            }`}
          />
        </div>
        {errors.name && (
          <p className="text-xs text-red-500 mt-1.5">{errors.name}</p>
        )}
      </div>

      {/* Phone field */}
      <div>
        <label className="text-xs font-medium text-gray-500 block mb-2">
          Phone Number
        </label>
        <div className="relative">
          <Phone
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder="e.g. +1 555-123-4567"
            autoComplete="tel"
            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none transition-all ${
              errors.phone
                ? "bg-red-50 border-2 border-red-300 focus:border-red-400"
                : "bg-gray-50 border-2 border-gray-200 focus:border-[#7C3AED]"
            }`}
          />
        </div>
        {errors.phone && (
          <p className="text-xs text-red-500 mt-1.5">{errors.phone}</p>
        )}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        type="submit"
        className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 mt-2"
        style={{
          background: "#7C3AED",
          boxShadow: "0 6px 24px rgba(124,58,237,0.25)",
        }}
      >
        Save Profile
        <ArrowRight size={16} />
      </motion.button>
    </form>
  );
}
