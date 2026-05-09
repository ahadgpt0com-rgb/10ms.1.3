'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { MessageCircle, Video, Play, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface GlobalSettings {
  whatsappLink: string;
  videoUrl: string;
}

export default function Home() {
  const { userData, loading } = useAuth();
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    if (userData) {
      getDoc(doc(db, 'settings', 'global')).then(snap => {
        if (snap.exists()) setSettings(snap.data() as GlobalSettings);
      });
    }
  }, [userData]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-8 w-full"
      >
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Welcome to the System
          </h1>
          <p className="text-xl text-muted-foreground">
            A secure workspace with profile photo uploads, role management, and admin dashboards.
          </p>
        </div>
        
        {!loading && (
          <div className="pt-8">
            {userData ? (
               <div className="space-y-12">
                <div className="space-y-4">
                  <p className="text-lg">Welcome back, <span className="font-semibold">{userData.username}</span>!</p>
                  <div className="flex justify-center flex-wrap gap-4">
                    <Button asChild size="lg">
                      <Link href="/profile">Manage Profile</Link>
                    </Button>
                    {userData.role === 'admin' && (
                      <Button asChild variant="outline" size="lg">
                        <Link href="/admin">Admin Dashboard</Link>
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 max-w-xl mx-auto">
                   <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col items-center gap-4 hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <MessageCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Community Group</h3>
                        <p className="text-sm text-muted-foreground mb-4">Join our WhatsApp discussion</p>
                        <Button 
                          asChild 
                          variant={settings?.whatsappLink ? "default" : "secondary"} 
                          disabled={!settings?.whatsappLink}
                          className="w-full"
                        >
                          <a href={settings?.whatsappLink || '#'} target="_blank" rel="noopener noreferrer">
                            {settings?.whatsappLink ? 'Join Now' : 'Not setup'}
                            {settings?.whatsappLink && <ExternalLink className="w-4 h-4 ml-2" />}
                          </a>
                        </Button>
                      </div>
                   </div>

                   <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col items-center gap-4 hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Video className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Exclusive Content</h3>
                        <p className="text-sm text-muted-foreground mb-4">Watch the special welcome video</p>
                        <Button 
                          variant={settings?.videoUrl ? "default" : "secondary"} 
                          disabled={!settings?.videoUrl}
                          className="w-full"
                          onClick={() => setVideoOpen(true)}
                        >
                          {settings?.videoUrl ? 'Watch Video' : 'Not setup'}
                          {settings?.videoUrl && <Play className="w-4 h-4 ml-2" />}
                        </Button>
                      </div>
                   </div>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground italic">Sign in from the top right to access features.</p>
            )}
          </div>
        )}
      </motion.div>

      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="sm:max-w-3xl overflow-hidden p-0 border-0 bg-black">
          <DialogTitle className="sr-only">Special Video</DialogTitle>
          <div className="aspect-video w-full">
            {settings?.videoUrl && (
              <video 
                src={settings.videoUrl} 
                controls 
                autoPlay 
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
