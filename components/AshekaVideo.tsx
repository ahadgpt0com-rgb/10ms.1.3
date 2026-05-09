'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getDownloadURL, ref } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AshekaVideo() {
  const { userData } = useAuth();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    if (userData?.name.toLowerCase() === 'asheka') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowVideo(true);
      // Try to get the video from Firebase Storage, otherwise use a placeholder
      getDownloadURL(ref(storage, 'asheka.mp4'))
        .then((url) => {
          setVideoUrl(url);
        })
        .catch((error) => {
          console.log('Asheka video not found in storage, using fallback.', error);
          // Fallback to a placeholder video URL if not found in storage
          setVideoUrl('https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'); 
        });
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowVideo(false);
    }
  }, [userData]);

  if (!showVideo || !videoUrl) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
      >
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-4 right-4 text-white/50 hover:text-white z-10"
          onClick={() => setShowVideo(false)}
        >
          <X className="w-8 h-8" />
        </Button>
        <video 
          src={videoUrl} 
          autoPlay 
          controls 
          className="w-full h-full object-contain"
        />
      </motion.div>
    </AnimatePresence>
  );
}
