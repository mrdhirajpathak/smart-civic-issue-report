import React, { useState, useEffect } from 'react';
import { Issue } from '@/types';
import { useLanguage } from '@/lib/LanguageContext';
import { db, auth } from '@/lib/firebase';
import { doc, updateDoc, increment, setDoc, deleteDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, ThumbsUp, AlertTriangle, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface IssueCardProps {
  issue: Issue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const { t } = useLanguage();
  const [hasVoted, setHasVoted] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = auth.currentUser?.uid === issue.authorUid;

  useEffect(() => {
    const checkVoteStatus = async () => {
      if (!auth.currentUser) return;
      
      const voteId = `${auth.currentUser.uid}_${issue.id}`;
      const voteRef = doc(db, 'votes', voteId);
      const voteSnap = await getDoc(voteRef);
      
      if (voteSnap.exists()) {
        setHasVoted(true);
      }
    };
    
    checkVoteStatus();
  }, [issue.id]);

  const handleVote = async () => {
    if (!auth.currentUser) {
      toast.error("Authentication error");
      return;
    }

    setIsVoting(true);
    const issueRef = doc(db, 'issues', issue.id);
    const voteId = `${auth.currentUser.uid}_${issue.id}`;
    const voteRef = doc(db, 'votes', voteId);

    try {
      if (hasVoted) {
        // Remove vote
        await deleteDoc(voteRef);
        await updateDoc(issueRef, {
          votes: increment(-1),
          updatedAt: serverTimestamp()
        });
        setHasVoted(false);
      } else {
        // Add vote
        await setDoc(voteRef, {
          issueId: issue.id,
          userId: auth.currentUser.uid,
          createdAt: serverTimestamp()
        });
        await updateDoc(issueRef, {
          votes: increment(1),
          updatedAt: serverTimestamp()
        });
        setHasVoted(true);
      }
    } catch (error) {
      console.error("Error voting:", error);
      toast.error("Failed to update vote");
    } finally {
      setIsVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t('confirm.delete') || "Are you sure you want to delete this report?")) return;
    
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'issues', issue.id));
      toast.success("Report deleted successfully");
    } catch (error) {
      console.error("Error deleting issue:", error);
      toast.error("Failed to delete report");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'in-progress': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-sky-500" />;
    }
  };

  const formattedDate = issue.createdAt 
    ? formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })
    : 'recently';

  return (
    <Card className="bg-white border-slate-200 hover:border-sky-200 hover:shadow-md transition-all duration-300 overflow-hidden group flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-600 capitalize">
                {t(`category.${issue.category}`)}
              </Badge>
              <Badge variant="outline" className={`capitalize ${getStatusColor(issue.status)}`}>
                {t(`status.${issue.status}`)}
              </Badge>
            </div>
            <h3 className="font-semibold text-lg text-slate-900 leading-tight group-hover:text-sky-600 transition-colors">
              {issue.title}
            </h3>
          </div>
          <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100 shrink-0">
            {getPriorityIcon(issue.priority)}
            <span className="text-xs font-medium text-slate-600 capitalize">{t(`priority.${issue.priority}`)}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pb-4 flex-grow">
        <p className="text-slate-600 text-sm line-clamp-3 mb-4">
          {issue.description}
        </p>
        
        <div className="space-y-2 mt-auto">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{issue.location}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="pt-0 pb-4 border-t border-slate-100 mt-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400">
            {t('issue.reportedBy')}
          </div>
          {isAuthor && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-7 w-7 text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
        <Button 
          variant={hasVoted ? "default" : "outline"}
          size="sm"
          onClick={handleVote}
          disabled={isVoting}
          className={`h-8 gap-1.5 rounded-full px-4 transition-all ${
            hasVoted 
              ? 'bg-sky-500 hover:bg-sky-600 text-white border-transparent' 
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-sky-600'
          }`}
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${hasVoted ? 'fill-current' : ''}`} />
          <span className="font-medium">{issue.votes || 0}</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
