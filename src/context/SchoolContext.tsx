import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_SCHOOL_SETTINGS,
  DEMO_GALLERY_ITEMS,
  DEMO_NEWS_ITEMS,
} from '../data/demoContent';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import type { GalleryPhoto, NewsArticle, SchoolSettings } from '../types/school';

const BOOTSTRAP_ADMIN_EMAIL = 'iruoghenedemonstrationschool@gmail.com';

interface SchoolContextValue {
  settings: SchoolSettings;
  settingsLoaded: boolean;
  galleryPhotos: GalleryPhoto[];
  usingDemoGallery: boolean;
  galleryLoading: boolean;
  newsArticles: NewsArticle[];
  usingDemoNews: boolean;
  newsLoading: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshPublicContent: () => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SchoolSettings>(DEFAULT_SCHOOL_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [dbGallery, setDbGallery] = useState<GalleryPhoto[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const [dbNews, setDbNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminCheckLoading(false);
        return;
      }

      setAdminCheckLoading(true);
      try {
        if (
          nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL &&
          nextUser.emailVerified
        ) {
          setIsAdmin(true);
        } else {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(adminDoc.exists() && Boolean(nextUser.emailVerified));
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setAdminCheckLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // School settings real-time listener
  useEffect(() => {
    const settingsRef = doc(db, 'school_settings', 'main');
    const unsubscribe = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          setSettings({
            ...DEFAULT_SCHOOL_SETTINGS,
            ...(snap.data() as Partial<SchoolSettings>),
            // Keep verified public identity and contact details consistent site-wide.
            schoolName: DEFAULT_SCHOOL_SETTINGS.schoolName,
            motto: DEFAULT_SCHOOL_SETTINGS.motto,
            address: DEFAULT_SCHOOL_SETTINGS.address,
            phone: DEFAULT_SCHOOL_SETTINGS.phone,
            email: DEFAULT_SCHOOL_SETTINGS.email,
            admissionsEmail: DEFAULT_SCHOOL_SETTINGS.admissionsEmail,
            officeHours: DEFAULT_SCHOOL_SETTINGS.officeHours,
          });
        } else {
          setSettings(DEFAULT_SCHOOL_SETTINGS);
        }
        setSettingsLoaded(true);
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, 'school_settings/main');
      },
    );
    return unsubscribe;
  }, [refreshTick]);

  // Public gallery real-time listener
  useEffect(() => {
    const q = query(
      collection(db, 'gallery_photos'),
      orderBy('createdAt', 'desc'),
      limit(120),
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({
          ...(d.data() as Omit<GalleryPhoto, 'id'>),
          id: d.id,
        }));
        setDbGallery(items);
        setGalleryLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'gallery_photos');
      },
    );
    return unsubscribe;
  }, [refreshTick]);

  // Public news real-time listener (must include published == true to satisfy security rules)
  useEffect(() => {
    const q = query(
      collection(db, 'news_events'),
      where('published', '==', true),
      limit(40),
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({
            ...(d.data() as Omit<NewsArticle, 'id'>),
            id: d.id,
          }))
          .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
        setDbNews(items);
        setNewsLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'news_events');
      },
    );
    return unsubscribe;
  }, [refreshTick]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const refreshPublicContent = useCallback(() => {
    setRefreshTick((v) => v + 1);
  }, []);

  const usingDemoGallery = !galleryLoading && dbGallery.length === 0;
  const galleryPhotos = usingDemoGallery ? DEMO_GALLERY_ITEMS : dbGallery;

  const usingDemoNews = !newsLoading && dbNews.length === 0;
  const newsArticles = usingDemoNews ? DEMO_NEWS_ITEMS : dbNews;

  return (
    <SchoolContext.Provider
      value={{
        settings,
        settingsLoaded,
        galleryPhotos,
        usingDemoGallery,
        galleryLoading,
        newsArticles,
        usingDemoNews,
        newsLoading,
        user,
        authReady,
        isAdmin,
        adminCheckLoading,
        signInWithEmail,
        signOutUser,
        refreshPublicContent,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool(): SchoolContextValue {
  const ctx = useContext(SchoolContext);
  if (!ctx) {
    throw new Error('useSchool must be used within SchoolProvider');
  }
  return ctx;
}
