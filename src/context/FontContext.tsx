import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Font from 'expo-font';

const FONT_FAMILIES = {
  serif: {
    regular: 'PlayfairDisplay_400Regular',
    bold: 'PlayfairDisplay_700Bold',
  },
  sans: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
    extrabold: 'Inter_800ExtraBold',
  },
} as const;

export type FontFamilies = typeof FONT_FAMILIES;

interface FontContextType {
  fontsLoaded: boolean;
  fonts: FontFamilies;
}

const FontContext = createContext<FontContextType>({
  fontsLoaded: false,
  fonts: FONT_FAMILIES,
});

export const FontProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      // ✅ Correct paths: package/SubfolderName/FontFile.ttf
      PlayfairDisplay_400Regular: require('@expo-google-fonts/playfair-display/400Regular/PlayfairDisplay_400Regular.ttf'),
      PlayfairDisplay_700Bold:    require('@expo-google-fonts/playfair-display/700Bold/PlayfairDisplay_700Bold.ttf'),
      Inter_400Regular:  require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
      Inter_500Medium:   require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
      Inter_600SemiBold: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
      Inter_700Bold:     require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'),
      Inter_800ExtraBold:require('@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.ttf'),
    })
      .then(() => setFontsLoaded(true))
      .catch(() => setFontsLoaded(true)); // Fallback to system font gracefully
  }, []);

  return (
    <FontContext.Provider value={{ fontsLoaded, fonts: FONT_FAMILIES }}>
      {children}
    </FontContext.Provider>
  );
};

export const useFonts = () => useContext(FontContext);
