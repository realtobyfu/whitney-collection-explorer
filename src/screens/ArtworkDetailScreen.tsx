import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import RenderHTML from 'react-native-render-html';
import type { RootStackParamList } from '../../App';

type DetailRouteProp = RouteProp<RootStackParamList, 'ArtworkDetail'>;

export function ArtworkDetailScreen() {
  const route = useRoute<DetailRouteProp>();
  const { artwork } = route.params;
  const { attributes: a } = artwork;
  const { width } = useWindowDimensions();
  const [imageAspect, setImageAspect] = useState(4 / 3);
  const imageUrl = a.images?.[0]?.url;
  const visualDescription = a.aiAltText ?? a.altText;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={[styles.image, { aspectRatio: imageAspect }]}
          resizeMode="contain"
          onLoad={e => {
            const { width: w, height: h } = e.nativeEvent.source;
            if (w && h) {
              setImageAspect(w / h);
            }
          }}
        />
      ) : null}

      {/* Title block */}
      <View style={styles.titleBlock}>
        {a.displayArtistText ? (
          <Text style={styles.artist}>{a.displayArtistText}</Text>
        ) : null}
        <Text style={styles.title}>{a.title}</Text>
        {a.displayDate ? (
          <Text style={styles.date}>{a.displayDate}</Text>
        ) : null}
      </View>

      <View style={styles.divider} />

      {/* Metadata */}
      <View style={styles.metadataSection}>
        {a.medium ? <MetadataRow label="MEDIUM" value={a.medium} /> : null}
        {a.dimensions ? (
          <MetadataRow label="DIMENSIONS" value={a.dimensions} />
        ) : null}
        {a.classification ? (
          <MetadataRow label="CLASSIFICATION" value={a.classification} />
        ) : null}
        {a.accessionNumber ? (
          <MetadataRow label="ACCESSION NUMBER" value={a.accessionNumber} />
        ) : null}
        {a.creditLine ? (
          <MetadataRow label="CREDIT" value={a.creditLine} />
        ) : null}
        {a.onView !== undefined ? (
          <MetadataRow label="ON VIEW" value={a.onView ? 'Yes' : 'No'} />
        ) : null}
      </View>

      {/* Description (HTML) */}
      {a.description ? (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <RenderHTML
              contentWidth={width - 40}
              source={{ html: a.description }}
              baseStyle={styles.descriptionBase}
            />
          </View>
        </>
      ) : null}

      {/* Visual description */}
      {visualDescription ? (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>VISUAL DESCRIPTION</Text>
            <Text style={styles.body}>{visualDescription}</Text>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

function MetadataRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metadataRow}>
      <Text style={styles.metadataLabel}>{label}</Text>
      <Text style={styles.metadataValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    paddingBottom: 60,
  },
  image: {
    width: '100%',
    backgroundColor: '#f5f5f5',
  },
  titleBlock: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 4,
  },
  artist: {
    fontSize: 16,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontStyle: 'italic',
  },
  date: {
    fontSize: 14,
    color: '#666',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 20,
    marginTop: 20,
  },
  metadataSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 14,
  },
  metadataRow: {
    gap: 2,
  },
  metadataLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: '#666',
  },
  metadataValue: {
    fontSize: 14,
    color: '#000',
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: '#666',
    marginBottom: 8,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#000',
  },
  descriptionBase: {
    fontSize: 15,
    lineHeight: 22,
    color: '#000',
  },
});
