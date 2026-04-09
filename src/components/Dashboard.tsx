import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Issue } from '@/types';
import { IssueCard } from './IssueCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, BarChart3, ListTodo, User as UserIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'list' | 'analytics'>('list');
  const [showMyIssues, setShowMyIssues] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const issuesData: Issue[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        issuesData.push({
          id: doc.id,
          ...data,
          // Handle Firestore timestamps
          createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
          updatedAt: data.updatedAt?.toDate?.().toISOString() || new Date().toISOString(),
        } as Issue);
      });
      setIssues(issuesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching issues:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter and sort logic
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          issue.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    const matchesOwnership = showMyIssues ? issue.authorUid === user?.uid : true;
    
    return matchesSearch && matchesStatus && matchesOwnership;
  }).sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === 'mostVoted') return (b.votes || 0) - (a.votes || 0);
    return 0;
  });

  // Analytics data
  const totalIssues = issues.length;
  const resolvedIssues = issues.filter(i => i.status === 'resolved').length;
  const pendingIssues = issues.filter(i => i.status === 'pending').length;
  const resolutionRate = totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0;
  
  const categoryCounts = issues.reduce((acc, issue) => {
    acc[issue.category] = (acc[issue.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const topCategory = Object.keys(categoryCounts).length > 0 
    ? Object.keys(categoryCounts).reduce((a, b) => categoryCounts[a] > categoryCounts[b] ? a : b)
    : 'None';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'analytics')} className="w-full sm:w-auto">
          <TabsList className="bg-slate-100 border border-slate-200 p-1">
            <TabsTrigger value="list" className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-500">
              <ListTodo className="w-4 h-4 mr-2" />
              {t('nav.dashboard')}
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-500">
              <BarChart3 className="w-4 h-4 mr-2" />
              {t('nav.analytics')}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {viewMode === 'list' && (
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder={t('search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-sky-500"
              />
            </div>
            <div className="flex gap-2 flex-wrap sm:flex-nowrap">
              {user && (
                <Button
                  variant={showMyIssues ? "default" : "outline"}
                  onClick={() => setShowMyIssues(!showMyIssues)}
                  className={`h-10 ${showMyIssues ? 'bg-sky-500 hover:bg-sky-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <UserIcon className="w-4 h-4 mr-2" />
                  My Issues
                </Button>
              )}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px] bg-white border-slate-200 text-slate-900 focus:ring-sky-500">
                  <Filter className="w-4 h-4 mr-2 text-slate-400" />
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 text-slate-900">
                  <SelectItem value="all">{t('filter.all')}</SelectItem>
                  <SelectItem value="pending">{t('filter.pending')}</SelectItem>
                  <SelectItem value="in-progress">{t('filter.inProgress')}</SelectItem>
                  <SelectItem value="resolved">{t('filter.resolved')}</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px] bg-white border-slate-200 text-slate-900 focus:ring-sky-500">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 text-slate-900">
                  <SelectItem value="newest">{t('sort.newest')}</SelectItem>
                  <SelectItem value="oldest">{t('sort.oldest')}</SelectItem>
                  <SelectItem value="mostVoted">{t('sort.mostVoted')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {viewMode === 'analytics' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="text-slate-500 text-sm font-medium mb-2">{t('analytics.total')}</div>
              <div className="text-4xl font-light text-slate-900">{totalIssues}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="text-emerald-600 text-sm font-medium mb-2">{t('analytics.resolved')}</div>
              <div className="text-4xl font-light text-emerald-600">{resolvedIssues}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="text-amber-600 text-sm font-medium mb-2">{t('analytics.pending')}</div>
              <div className="text-4xl font-light text-amber-600">{pendingIssues}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="text-sky-600 text-sm font-medium mb-2">{t('analytics.resolutionRate')}</div>
              <div className="text-4xl font-light text-sky-600">{resolutionRate}%</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white border-slate-200 shadow-sm sm:col-span-2 lg:col-span-4">
            <CardContent className="p-6">
              <div className="text-slate-900 text-sm font-medium mb-4">Issues by Category</div>
              <div className="space-y-4">
                {Object.entries(categoryCounts).sort((a, b) => (b[1] as number) - (a[1] as number)).map(([category, count]) => (
                  <div key={category} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-700 capitalize">{t(`category.${category}`)}</span>
                      <span className="text-slate-500 font-medium">{count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-sky-500 rounded-full" 
                        style={{ width: `${((count as number) / totalIssues) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {Object.keys(categoryCounts).length === 0 && (
                  <div className="text-slate-400 text-sm text-center py-4">No data available</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-[220px] rounded-xl bg-white animate-pulse border border-slate-200 shadow-sm" />
              ))}
            </div>
          ) : filteredIssues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredIssues.map((issue, i) => (
                <div 
                  key={issue.id} 
                  className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both"
                  style={{ animationDelay: `${i * 50}ms`, animationDuration: '500ms' }}
                >
                  <IssueCard issue={issue} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-slate-200 rounded-xl bg-white shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-xl font-medium text-slate-900 mb-2">{t('empty.title')}</h3>
              <p className="text-slate-500 max-w-md">{t('empty.description')}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
