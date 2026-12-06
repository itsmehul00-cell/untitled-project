import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Clock, Search as SearchIcon, TrendingUp, X } from 'lucide-react-native';
import { CATEGORIES, VideoItem, searchVideos } from '@/lib/data/catalog';
import { useLibrary } from '@/lib/library/LibraryProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { VideoRow } from '@/components/video/VideoRow';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/StateViews';

const TRENDING = [
  'Big Buck Bunny',
  'Tears of Steel',
  'ambient',
  'HLS',
  'podcast',
  'shorts',
];

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { searchHistory, pushSearch, removeSearch, clearSearches } = useLibrary();

  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [category, setCategory] = useState('All');
  const inputRef = useRef<TextInput>(null);

  const results = useMemo(() => {
    const found = submitted ? searchVideos(submitted) : [];
    if (category === 'All') return found;
    return found.filter((item) => item.category === category);
  }, [submitted, category]);

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setSubmitted(trimmed);
    pushSearch(trimmed);
    Keyboard.dismiss();
  };

  const openVideo = (item: VideoItem) => {
    router.push({ pathname: '/watch/[id]', params: { id: item.id } });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SearchIcon color={colors.textMuted} size={18} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => submit(query)}
            placeholder="Search videos, channels, topics"
            placeholderTextColor={colors.textFaint}
            returnKeyType="search"
            style={[styles.input, { color: colors.text }]}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search query"
          />
          {query.length ? (
            <Pressable
              onPress={() => {
                setQuery('');
                setSubmitted('');
                inputRef.current?.focus();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <X color={colors.textMuted} size={18} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {!submitted ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {searchHistory.length ? (
            <View style={styles.block}>
              <View style={styles.blockHeader}>
                <Text style={[styles.blockTitle, { color: colors.text }]}>Recent searches</Text>
                <Pressable onPress={clearSearches} hitSlop={8} accessibilityRole="button">
                  <Text style={[styles.clearAll, { color: colors.accent }]}>Clear all</Text>
                </Pressable>
              </View>
              <View style={styles.historyList}>
                {searchHistory.map((entry) => (
                  <Pressable
                    key={entry}
                    onPress={() => {
                      setQuery(entry);
                      submit(entry);
                    }}
                    onLongPress={() => removeSearch(entry)}
                    accessibilityRole="button"
                    style={[styles.historyRow, { borderBottomColor: colors.border }]}
                  >
                    <Clock color={colors.textMuted} size={16} />
                    <Text style={[styles.historyText, { color: colors.text }]} numberOfLines={1}>
                      {entry}
                    </Text>
                    <Pressable
                      onPress={() => removeSearch(entry)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${entry}`}
                    >
                      <X color={colors.textFaint} size={15} />
                    </Pressable>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.block}>
            <View style={styles.blockHeader}>
              <TrendingUp color={colors.textMuted} size={18} />
              <Text style={[styles.blockTitle, { color: colors.text }]}>Trending searches</Text>
            </View>
            <View style={styles.trendingWrap}>
              {TRENDING.map((entry) => (
                <Chip
                  key={entry}
                  label={entry}
                  onPress={() => {
                    setQuery(entry);
                    submit(entry);
                  }}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View>
              <Text style={[styles.resultCount, { color: colors.textMuted }]}>
                {results.length} result{results.length === 1 ? '' : 's'} for “{submitted}”
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                {CATEGORIES.map((name) => (
                  <Chip
                    key={name}
                    label={name}
                    compact
                    selected={category === name}
                    onPress={() => setCategory(name)}
                  />
                ))}
              </ScrollView>
            </View>
          }
          renderItem={({ item }) => <VideoRow item={item} onPress={() => openVideo(item)} />}
          ListEmptyComponent={
            <EmptyState
              icon={SearchIcon}
              title="No matches"
              message={`We could not find anything for “${submitted}”. Try a different keyword or clear the filters.`}
              actionLabel="Clear filters"
              onAction={() => setCategory('All')}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 999,
    paddingHorizontal: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    paddingVertical: 0,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  block: {
    paddingHorizontal: 16,
    marginTop: 22,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  blockTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  clearAll: {
    fontSize: 13,
    fontWeight: '700',
  },
  historyList: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyText: {
    flex: 1,
    fontSize: 14.5,
    marginLeft: 12,
  },
  trendingWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  resultCount: {
    fontSize: 12.5,
    marginTop: 16,
    marginBottom: 12,
  },
  filterRow: {
    paddingBottom: 14,
  },
});
