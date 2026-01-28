import React from 'react';
import ClientPage from '@/app/client-page';
import { getEmails } from '@/actions/getEmails';

interface HomeProps {
  searchParams: Promise<{ search?: string; filter?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const searchTerm = params?.search;
  const filter = params?.filter || 'inbox';
  
  const emailListDef = await getEmails({ filter, searchTerm });

  return (
    <ClientPage emails={emailListDef} />
  );
}

