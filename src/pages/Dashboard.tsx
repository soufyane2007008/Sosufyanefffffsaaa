import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Plus, LayoutTemplate, Settings2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!auth.currentUser) {
        navigate('/auth');
        return;
      }
      
      try {
        const q = query(
          collection(db, 'projects'), 
          where('userId', '==', auth.currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const projs: any[] = [];
        querySnapshot.forEach((doc) => {
          projs.push({ id: doc.id, ...doc.data() });
        });
        projs.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
        setProjects(projs);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchProjects();
      } else {
        navigate('/auth');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-yellow-500" /></div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('dashboard')}</h1>
          <p className="text-muted-foreground">{t('manageProjects')}</p>
        </div>
        <Button className="bg-yellow-500 hover:bg-yellow-600 text-black" onClick={() => navigate('/builder')}>
          <Plus className="mr-2 h-4 w-4" />
          {t('createNewSite')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card className="h-full flex flex-col hover:border-yellow-500/50 transition-colors cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <LayoutTemplate className="h-8 w-8 text-yellow-500" />
                  <span className={`text-xs px-2 py-1 rounded-full ${project.status === 'Published' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                    {project.status || 'Draft'}
                  </span>
                </div>
                <CardTitle className="mt-4">{project.name}</CardTitle>
                <CardDescription>
                  {project.createdAt ? new Date(project.createdAt.toMillis()).toLocaleDateString() : 'Just now'}
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto pt-4 border-t flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => navigate('/builder')}>
                  <Settings2 className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: projects.length * 0.1 }}
        >
          <Card className="h-full flex flex-col items-center justify-center border-dashed hover:border-yellow-500/50 transition-colors cursor-pointer bg-muted/50 min-h-[200px]" onClick={() => navigate('/builder')}>
            <CardContent className="flex flex-col items-center justify-center pt-6">
              <div className="h-12 w-12 rounded-full bg-yellow-500/10 flex items-center justify-center mb-4">
                <Plus className="h-6 w-6 text-yellow-500" />
              </div>
              <p className="font-medium">{t('createNewSite')}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
