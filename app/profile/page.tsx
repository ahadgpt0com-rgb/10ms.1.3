'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db, storage } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload, Camera } from 'lucide-react';
import { PhotoCropper } from '@/components/PhotoCropper';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function ProfilePage() {
  const { userData, updateUserData } = useAuth();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Photo upload states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (userData) {
      setUsername(userData.username);
    }
  }, [userData]);

  if (!userData) {
    return <div className="p-8 text-center">Please sign in to view your profile.</div>;
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username cannot be empty');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await updateDoc(doc(db, 'users', userData.id), {
        username: username.trim(),
        updatedAt: Date.now()
      });
      updateUserData({ username: username.trim() });
      setSuccess('Profile updated successfully');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setImageToCrop(reader.result as string);
      };
      reader.readAsDataURL(file);
      // Reset input so the same file can be selected again
      e.target.value = '';
    }
  };

  const handleCrop = async (blob: Blob) => {
    setUploading(true);
    setImageToCrop(null); // Close cropper dialog
    setError('');
    setSuccess('');
    try {
      const fileRef = ref(storage, `profiles/${userData.id}/${Date.now()}.jpg`);
      await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(fileRef);
      
      await updateDoc(doc(db, 'users', userData.id), {
        photoURL: url,
        updatedAt: Date.now()
      });
      updateUserData({ photoURL: url });
      setSuccess('Profile photo updated successfully');
    } catch (err: any) {
      setError(err.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
        <p className="text-muted-foreground mt-2">Manage your personal information and profile photo.</p>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm space-y-8">
        
        {/* Photo Section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b">
          <div className="relative h-32 w-32 rounded-full border-4 border-muted overflow-hidden bg-muted flex items-center justify-center group shrink-0">
            {uploading ? (
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            ) : userData.photoURL ? (
              <Image src={userData.photoURL} alt={userData.username} fill className="object-cover" referrerPolicy="no-referrer" />
            ) : (
              <Camera className="h-10 w-10 text-muted-foreground opacity-50" />
            )}
            {!uploading && (
              <div 
                className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-6 w-6 text-white" />
              </div>
            )}
          </div>
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="font-medium text-lg">Profile Photo</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Upload a new photo to personalize your profile. We recommend a square image.</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2" 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              Change Photo
            </Button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>
        </div>

        {/* Info Section */}
        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input 
              id="username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              placeholder="Your display name"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Role</Label>
            <Input value={userData.role.toUpperCase()} disabled className="bg-muted font-mono" />
            <p className="text-xs text-muted-foreground">Roles are managed by administrators.</p>
          </div>

          <div className="pt-2">
            {error && <p className="text-sm text-destructive mb-4">{error}</p>}
            {success && <p className="text-sm text-green-600 dark:text-green-400 mb-4">{success}</p>}
            
            <Button type="submit" disabled={loading || username === userData.username}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save Changes
            </Button>
          </div>
        </form>
      </div>

      <Dialog open={!!imageToCrop} onOpenChange={(open) => { if (!open) setImageToCrop(null); }}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Crop Photo</DialogTitle>
          </DialogHeader>
          {imageToCrop && (
            <PhotoCropper 
              image={imageToCrop} 
              onCrop={handleCrop} 
              onCancel={() => setImageToCrop(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
