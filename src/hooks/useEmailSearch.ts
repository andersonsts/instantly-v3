import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Email } from '@/lib/schema';
import { FilterType } from '@/utils/filter';

export function useEmailSearch(initialEmails: Email[]) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [emailList, setEmailList] = useState<Email[]>(initialEmails);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchParams.get('search') || '');
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const filter = (searchParams.get('filter') as FilterType) || 'inbox';
  const previousFilterRef = useRef(filter);
  const previousDebouncedSearchRef = useRef(debouncedSearchTerm);

  // Debounce search term and update URL
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      
      const params = new URLSearchParams(searchParams.toString());
      if (searchTerm.trim()) {
        params.set('search', searchTerm.trim());
      } else {
        params.delete('search');
      }
      // Preserve filter param
      const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
      router.replace(newUrl, { scroll: false });
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, router, searchParams]);

  // Fetch emails from API when debounced search term or filter changes
  useEffect(() => {
    const hasFilterChanged = previousFilterRef.current !== filter;
    const hasSearchChanged = previousDebouncedSearchRef.current !== debouncedSearchTerm;
    
    // Only fetch if filter or search actually changed
    if (!hasFilterChanged && !hasSearchChanged) {
      return;
    }

    previousFilterRef.current = filter;
    previousDebouncedSearchRef.current = debouncedSearchTerm;

    const fetchEmails = async () => {
      // If no search term and filter is inbox, use initial emails
      if (!debouncedSearchTerm.trim() && filter === 'inbox') {
        setIsSearching(false);
        setEmailList(initialEmails);
        return;
      }

      try {
        setIsSearching(true);
        const params = new URLSearchParams();
        if (debouncedSearchTerm.trim()) {
          params.set('search', debouncedSearchTerm.trim());
        }
        if (filter && filter !== 'inbox') {
          params.set('filter', filter);
        }
        const response = await fetch(`/api/emails?${params.toString()}`);
        
        if (!response.ok) throw new Error('Failed to fetch emails');
        
        const emails = await response.json();
        setEmailList(emails);
      } catch (error) {
        console.error('Error fetching emails:', error);
        setEmailList(initialEmails);
      } finally {
        setIsSearching(false);
      }
    };

    fetchEmails();
  }, [debouncedSearchTerm, filter, initialEmails]);

  // Update email list when initial emails change (only when no active search/filter and not currently fetching)
  useEffect(() => {
    if (!debouncedSearchTerm.trim() && !isSearching && !searchTerm.trim() && filter === 'inbox' && previousFilterRef.current === 'inbox') {
      setEmailList(initialEmails);
    }
  }, [initialEmails, debouncedSearchTerm, isSearching, searchTerm, filter]);

  return { emailList, setEmailList, searchTerm, setSearchTerm, isSearching };
}
