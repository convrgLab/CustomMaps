import { useState, useEffect } from 'react';
import { CustomMap } from '@/types';
import { api } from '@/data/mockData';
import { Header } from '@/components/layout/Header';
import { MapCard } from '@/components/dashboard/MapCard';
import { CreateMapDialog } from '@/components/dashboard/CreateMapDialog';
import { SearchInput } from '@/components/common/SearchInput';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const [maps, setMaps] = useState<CustomMap[]>([]);
  const [filteredMaps, setFilteredMaps] = useState<CustomMap[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadMaps();
  }, []);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredMaps(maps);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = maps.filter(
        (map) =>
          map.title.toLowerCase().includes(query) ||
          map.description?.toLowerCase().includes(query) ||
          map.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
      setFilteredMaps(filtered);
    }
  }, [searchQuery, maps]);

  const loadMaps = async () => {
    try {
      const data = await api.listMaps();
      setMaps(data);
      setFilteredMaps(data);
    } catch (error) {
      console.error('Failed to load maps:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container px-6 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">Your Custom Maps</h1>
          <p className="text-lg text-muted-foreground">
            Create, organize, and share your favorite places
          </p>
        </div>

        {/* Search and Create */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1">
            <SearchInput
              placeholder="Search maps by title, description, or tags..."
              onSearch={setSearchQuery}
            />
          </div>
          <CreateMapDialog />
        </div>

        {/* Maps Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredMaps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaps.map((map) => (
              <MapCard key={map.id} map={map} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">
              {searchQuery ? 'No maps match your search' : 'No maps yet'}
            </p>
            {!searchQuery && <CreateMapDialog />}
          </div>
        )}
      </main>
    </div>
  );
}
