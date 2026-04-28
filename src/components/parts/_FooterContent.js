import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { NativeBaseProvider, Box, HStack, Center, Pressable } from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import { phonecall, text, web } from 'react-native-communications';

const FooterContact = (props) => {
  const realstate = props.realstate;

  useEffect(() => {
    console.log('The realstate in FooterContact is:', realstate);
  }, []);

  const onPressingWhatsApp = () => {
    const phone = '+98' + realstate.phone;
    const address = `https://wa.me/${phone}`;
    web(address);
  };

  const onPressingSms = () => {
    text(realstate.phone);
  };

  const onPressingCall = () => {
    alert('pressed');
    phonecall(realstate.phone, false);
  };

  return (
    <NativeBaseProvider>
      <Box flex={1} bg="white" safeAreaTop width="100%" maxW="100%" alignSelf="center">
        <HStack bg="white" alignItems="center" safeAreaBottom shadow={6} justifyContent="space-around" padding={2}>

          {/* WhatsApp Button - Gray */}
          <Pressable cursor="pointer" onPress={onPressingWhatsApp}>
            <Center>
              <Icon size={28} style={{ color: '#444' }} name="logo-whatsapp" />
            </Center>
          </Pressable>

          {/* Highlighted Green Call Button */}
          <Pressable cursor="pointer" onPress={onPressingCall}>
            <Center
              style={{
                backgroundColor: '#34C759', // Green Call Button (iOS Green)
                borderRadius: 50,
                padding: 12,
                width: 55, 
                height: 55,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Icon size={32} style={{ color: 'white' }} name="call" />
            </Center>
          </Pressable>

          {/* SMS Button - Gray */}
          <Pressable cursor="pointer" onPress={onPressingSms}>
            <Center>
              <Icon size={28} style={{ color: '#444' }} name="mail-outline" />
            </Center>
          </Pressable>

        </HStack>
      </Box>
    </NativeBaseProvider>
  );
};

export default FooterContact;