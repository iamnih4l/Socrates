"use client";

import React from 'react';
import { motion } from 'framer-motion';

export const AICoreOrb = ({ isPulsing = false }: { isPulsing?: boolean }) => {
  return (
    <div className="relative w-32 h-32 mx-auto">
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
        animate={{
          scale: isPulsing ? [1, 1.25, 1] : 1,
          rotate: 360,
        }}
        transition={{
          scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
        }}
        style={{ filter: 'blur(20px)', opacity: isPulsing ? 0.8 : 0.6 }}
      />
      <motion.div
        className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400"
        animate={{ scale: isPulsing ? [1, 1.15, 1] : 1 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ filter: 'blur(10px)', opacity: isPulsing ? 0.9 : 0.8 }}
      />
      <motion.div
        className="absolute inset-8 rounded-full bg-white"
        animate={{ opacity: isPulsing ? [0.7, 1, 0.7] : 0.9 }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ boxShadow: isPulsing ? '0 0 50px rgba(147, 51, 234, 1)' : '0 0 40px rgba(147, 51, 234, 0.8)' }}
      />
    </div>
  );
};
