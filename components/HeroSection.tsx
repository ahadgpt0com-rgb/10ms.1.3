'use client';

import { motion } from 'motion/react';
import { useAuth } from '@/lib/auth-context';
import { Button, buttonVariants } from '@/components/ui/button';
import { LogIn, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { LoginDialog } from './LoginDialog';

export function HeroSection() {
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <section className="w-full flex flex-col items-center px-4 sm:px-6 py-20 lg:py-32 bg-dot-black/[0.05] dark:bg-dot-white/[0.05] overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl text-center"
      >
        <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20">
          The ultimate HSC &apos;26 Community
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-display font-bold tracking-tight text-foreground mb-8">
          Learn, collaborate, and <span className="text-primary">succeed</span> together.
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Join thousands of HSC &apos;26 students. Access premium notes, join group discussions, and prepare for your exams effectively.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {user ? (
            <Link href="/discussions" className={buttonVariants({ size: "lg", className: "rounded-full px-8 gap-2" })}>
              Go to Discussions <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Button size="lg" className="rounded-full px-8 gap-2" onClick={() => setLoginOpen(true)}>
              <LogIn className="w-4 h-4" />
              Get Started for Free
            </Button>
          )}
          <Link href="#features" className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-full px-8" })}>
            Learn More
          </Link>
        </div>
      </motion.div>
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </section>
  );
}
