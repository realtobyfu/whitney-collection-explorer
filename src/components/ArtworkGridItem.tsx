import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import type { Artwork } from '../models/Artwork';

interface Props {
  artwork: Artwork;
}

export function ArtworkGridItem({ artwork }: Props) {
  const { attributes: a } = artwork;
  const imageUrl = a.images?.[0]?.url;
  const [imageState, setImageState] = useState< 'loading' | 'loaded' | 'error'>(
    'loading',
  );

  return (
    <View style={styles.container}>
      {imageUrl ? (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
            onLoad={() => setImageState('loaded')}
            onError={() => setImageState('error')}
          />
          {imageState === 'loading' && (
            <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
              <ActivityIndicator size="small" color="#999" />
            </View>
          )}
          {imageState === 'error' && (
            <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
              <Text style={styles.noImageText}>NO IMAGE</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={[styles.imageContainer, styles.placeholder]}>
          <Text style={styles.noImageText}>NO IMAGE</Text>
        </View>
      )}

      <View style={styles.textContainer}>
        {a.displayArtistText ? (
          <Text style={styles.artist} numberOfLines={1}>
            {a.displayArtistText}
          </Text>
        ) : null}
        <Text style={styles.title} numberOfLines={2}>
          {a.title}
        </Text>
        {a.displayDate ? (
          <Text style={styles.date}>{a.displayDate}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: '#e8e8e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#999',
    letterSpacing: 1,
  },
  textContainer: {
    paddingTop: 6,
    gap: 2,
  },
  artist: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000',
  },
  title: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#000',
  },
  date: {
    fontSize: 10,
    color: '#666',
  },
});
