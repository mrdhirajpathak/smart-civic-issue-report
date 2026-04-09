import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface IssueFormProps {
  onSuccess?: () => void;
}

export function IssueForm({ onSuccess }: IssueFormProps) {
  const { t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    priority: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      toast.error("Authentication error. Please try again later.");
      return;
    }

    if (!formData.title || !formData.description || !formData.category || !formData.location || !formData.priority) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'issues'), {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        location: formData.location,
        status: 'pending',
        priority: formData.priority,
        votes: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        authorUid: auth.currentUser.uid,
      });
      
      toast.success(t('form.success'));
      setFormData({
        title: '',
        description: '',
        category: '',
        location: '',
        priority: '',
      });
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Error adding document: ", error);
      toast.error(t('form.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto border-slate-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-sky-600">{t('form.title')}</CardTitle>
        <CardDescription className="text-slate-500">{t('app.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-slate-700">{t('form.issueTitle')} *</Label>
            <Input 
              id="title" 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              placeholder={t('form.issueTitlePlaceholder')} 
              className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-sky-500"
              required 
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description" className="text-slate-700">{t('form.description')} *</Label>
            <Textarea 
              id="description" 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              placeholder={t('form.descriptionPlaceholder')} 
              className="min-h-[120px] bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-sky-500"
              required 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-slate-700">{t('form.category')} *</Label>
              <Select value={formData.category} onValueChange={(val) => handleSelectChange('category', val)} required>
                <SelectTrigger className="bg-white border-slate-200 text-slate-900 focus:ring-sky-500">
                  <SelectValue placeholder={t('form.category')} />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 text-slate-900">
                  <SelectItem value="pothole">{t('category.pothole')}</SelectItem>
                  <SelectItem value="garbage">{t('category.garbage')}</SelectItem>
                  <SelectItem value="water">{t('category.water')}</SelectItem>
                  <SelectItem value="infrastructure">{t('category.infrastructure')}</SelectItem>
                  <SelectItem value="other">{t('category.other')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority" className="text-slate-700">{t('form.priority')} *</Label>
              <Select value={formData.priority} onValueChange={(val) => handleSelectChange('priority', val)} required>
                <SelectTrigger className="bg-white border-slate-200 text-slate-900 focus:ring-sky-500">
                  <SelectValue placeholder={t('form.priority')} />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 text-slate-900">
                  <SelectItem value="low">{t('priority.low')}</SelectItem>
                  <SelectItem value="medium">{t('priority.medium')}</SelectItem>
                  <SelectItem value="high">{t('priority.high')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-slate-700">{t('form.location')} *</Label>
            <Input 
              id="location" 
              name="location" 
              value={formData.location} 
              onChange={handleChange} 
              placeholder={t('form.locationPlaceholder')} 
              className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-sky-500"
              required 
            />
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-6 rounded-lg transition-all shadow-sm"
          >
            {isSubmitting ? t('form.submitting') : t('form.submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
