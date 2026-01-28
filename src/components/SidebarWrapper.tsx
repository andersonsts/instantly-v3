'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import { FilterType } from '@/utils/filter';

export default function SidebarWrapper() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const filter = (searchParams.get('filter') as FilterType) || 'inbox';

  const handleFilterChange = (newFilter: FilterType) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newFilter === 'inbox') {
      params.delete('filter');
    } else {
      params.set('filter', newFilter);
    }
    // Preserve all other params (like search)
    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    router.push(newUrl);
  };

  return <Sidebar activeFilter={filter} onFilterChange={handleFilterChange} />;
}
