import React, { useState, useRef, useEffect,useCallback,useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Dimensions,
  TextInput,
  Animated,
  Easing,
  TouchableWithoutFeedback,
  ActivityIndicator
} from 'react-native';
import {
  FormControl,
  Input,
  TextArea,
  Box,
  Button,
  Select,
  Actionsheet,
  useDisclose,
  HStack,
  Divider,
} from 'native-base';
import Icon from 'react-native-vector-icons/Ionicons';
import Video from 'react-native-video';
import Modal from 'react-native-modal';
import styles from './styles';
import VideoTrimmer from '../parts/VideoTrimmer';

const { width, height } = Dimensions.get('window');

// ==================== Step Indicator ====================
export const StepIndicator = ({ currentStep, onClose, isEditMode, isDraft }) => {
  const totalSteps = 2;
  
  const getStepTitle = () => {
    if (currentStep === 1) {
      return 'تصاویر و توضیحات';
    } else if (currentStep === 2) {
      return 'مشخصات ملک';
    }
    return '';
  };

  const getSubtitle = () => {
    if (isEditMode) {
      return 'ویرایش ملک';
    }
    if (isDraft) {
      return 'ادامه پیش‌نویس';
    }
    return 'ثبت ملک جدید';
  };
  
  return (
    <View style={styles.stepContainer}>
      <View style={styles.stepHeader}>
        <TouchableOpacity onPress={onClose} style={styles.stepCloseButton}>
          <Icon name="close" size={24} color="#333" />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <Text style={styles.stepTextTitle}>
            {getSubtitle()}
          </Text>
        </View>
      </View>
      
      <View style={styles.stepProgressWrapper}>
        <View style={styles.stepProgressBar}>
          <View style={[
            styles.stepProgressFill,
            { width: currentStep === 1 ? '50%' : '100%' }
          ]} />
        </View>
        <Text style={styles.stepTextSubtitle}>
          صفحه {currentStep} از {totalSteps}: {getStepTitle()}
        </Text>
      </View>
    </View>
  );
};

// ==================== کامپوننت انتخاب دسته بندی ====================
export const CategorySelector = ({ selectedCategory, onPress, formatCategoryName }) => {
  return (
    <>
      <TouchableOpacity onPress={onPress} style={styles.categorySelector}>
        <Icon name="chevron-back-outline" size={24} color="#bc323b" />
        <Text
          style={[
            styles.categorySelectorText,
            selectedCategory ? styles.categorySelectorSelected : styles.categorySelectorPlaceholder,
          ]}
        >
          {selectedCategory ? formatCategoryName(selectedCategory.name) : 'دسته بندی را انتخاب کنید'}
        </Text>
      </TouchableOpacity>
    </>
  );
};

// ==================== کامپوننت انتخاب موقعیت ملک ====================
export const LocationSelector = ({ 
  selectedLocation, 
  onPress, 
  formatLocationName 
}) => {
  const getDisplayText = () => {
    if (!selectedLocation) {
      return 'انتخاب موقعیت ملک';
    }
    if (selectedLocation.formatted) {
      return selectedLocation.formatted;
    }
    if (selectedLocation.city && selectedLocation.neighbourhood) {
      return `${selectedLocation.city} - ${selectedLocation.neighbourhood}`;
    }
    if (selectedLocation.city) {
      return selectedLocation.city;
    }
    return 'موقعیت ملک را انتخاب کنید';
  };

  return (
    <>
      <TouchableOpacity onPress={onPress} style={styles.locationSelector}>
        <Icon name="chevron-back-outline" size={24} color="#4CAF50" />
        <Text
          style={[
            styles.locationSelectorText,
            selectedLocation ? styles.locationSelectorSelected : styles.locationSelectorPlaceholder,
          ]}
        >
          {getDisplayText()}
        </Text>
        <Icon name="location-outline" size={24} color="#999" />
      </TouchableOpacity>
    </>
  );
};

// ==================== کامپوننت ورودی عنوان ====================
export const TitleInput = React.forwardRef(({ value, onChangeText }, ref) => {
  return (
    <>
      <Input
        ref={ref}
        backgroundColor="white"
        height={60}
        padding={15}
        margin={3}
        borderRadius={10}
        fontFamily="iransans"
        fontSize={16}
        borderColor="gray"
        borderWidth={1}
        _focus={{
          borderColor: '#a92b31',
          borderWidth: 2,
        }}
        value={value}
        onChangeText={onChangeText}
        placeholder="عنوان ملک را اینجا وارد کنید"
        maxLength={90}
        autoFocus
      />
    </>
  );
});

// ==================== کامپوننت فیلد معمولی با Floating Label ====================
// export const NormalFieldInput = ({ 
//   field, 
//   value, 
//   onChangeText, 
//   onBlur,
//   numToPersian,
//   isRequired,
//   formatNumber,
// }) => {
//   const [isFocused, setIsFocused] = useState(false);
//   const displayValue = value || '';
//   const numValue = displayValue.replace(/[^0-9]/g, '');
//   const inputRef = useRef(null);
  
//   const labelAnim = useRef(new Animated.Value(0)).current;
//   const isActive = isFocused || displayValue.length > 0;

//   useEffect(() => {
//     Animated.timing(labelAnim, {
//       toValue: isActive ? 1 : 0,
//       duration: 200,
//       easing: Easing.inOut(Easing.ease),
//       useNativeDriver: false,
//     }).start();
//   }, [isActive]);

//   const labelTop = labelAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: [22, -8],
//   });

//   const labelFontSize = labelAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: [16, 11],
//   });

//   const labelColor = labelAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: ['#999', '#bc323b'],
//   });

//   const labelPaddingHorizontal = labelAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: [0, 6],
//   });

//   const handleClear = () => {
//     onChangeText('');
//     inputRef.current?.focus();
//   };

//   const handlePress = () => {
//     inputRef.current?.focus();
//   };

//   const handleChangeText = useCallback((text) => {
//     const numericText = text.replace(/[^0-9]/g, '');
//     if (numericText !== value) {
//       onChangeText(numericText);
//     }
//   }, [value, onChangeText]);

//   const persianText = useMemo(() => {
//     if (numValue.length > 0 && numToPersian) {
//       return numToPersian(numValue);
//     }
//     return '';
//   }, [numValue, numToPersian]);

//   return (
//     <TouchableOpacity 
//       activeOpacity={1} 
//       style={{ flex: 1 }}
//       onPress={handlePress}
//     >
//       <View style={[styles.floatingContainer, isFocused && styles.floatingContainerFocused]}>
//         <Animated.View 
//           style={[
//             styles.floatingLabelWrapper,
//             {
//               top: labelTop,
//               paddingHorizontal: labelPaddingHorizontal,
//             }
//           ]}
//         >
//           <Animated.Text 
//             style={[
//               styles.floatingLabel,
//               {
//                 fontSize: labelFontSize,
//                 color: labelColor,
//               }
//             ]}
//           >
//             {field.value}
//             {isRequired && <Text style={styles.required}> *</Text>}
//             {field.unit && <Text style={styles.floatingLabelUnit}> ({field.unit})</Text>}
//           </Animated.Text>
//         </Animated.View>
        
//         <View style={styles.floatingInputRow}>
//           {displayValue.length > 0 && (
//             <TouchableOpacity 
//               onPress={handleClear}
//               style={styles.floatingClearButton}
//               activeOpacity={0.7}
//             >
//               <Icon name="close-circle" size={22} color="#999" />
//             </TouchableOpacity>
//           )}
          
//           <TextInput
//             ref={inputRef}
//             style={styles.floatingInput}
//             placeholder=""
//             placeholderTextColor="transparent"
//             keyboardType="numeric"
//             value={displayValue}
//             onChangeText={handleChangeText}
//             onFocus={() => setIsFocused(true)}
//             onBlur={() => {
//               setIsFocused(false);
//               if (onBlur) onBlur();
//             }}
//             textAlign="right"
//             // ==================== اضافه کردن این خط ====================
//             pointerEvents="none"
//           />
//         </View>
//       </View>

//       <View style={styles.floatingHint}>
//         <Text style={styles.floatingHintText}>
//           {persianText}
//         </Text>
//       </View>
//     </TouchableOpacity>
//   );
// };


export const NormalFieldInput = ({ 
  field, 
  value, 
  onChangeText, 
  onBlur,
  numToPersian,
  isRequired,
  formatNumber,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const displayValue = value || '';
  const numValue = displayValue.replace(/[^0-9]/g, '');
  const inputRef = useRef(null);
  
  const labelAnim = useRef(new Animated.Value(0)).current;
  const isActive = isFocused || displayValue.length > 0;

  useEffect(() => {
    Animated.timing(labelAnim, {
      toValue: isActive ? 1 : 0,
      duration: 200,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [isActive]);

  const labelTop = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [22, -8],
  });

  const labelFontSize = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 11],
  });

  const labelColor = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#999', '#bc323b'],
  });

  const labelPaddingHorizontal = labelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 6],
  });

  const handleClear = () => {
    onChangeText('');
    inputRef.current?.focus();
  };

  const handlePress = () => {
    inputRef.current?.focus();
  };

  // ==================== تابع فرمت قیمت ====================
  const formatPrice = (text) => {
    if (!text) return '';
    const numbers = text.replace(/[^0-9]/g, '');
    if (!numbers) return '';
    return numbers.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // ==================== مقدار نمایشی با فرمت کاما ====================
  const formattedDisplayValue = useMemo(() => {
    if (displayValue) {
      return formatPrice(displayValue);
    }
    return '';
  }, [displayValue]);

  const handleChangeText = useCallback((text) => {
    // فقط اعداد مجاز هستند
    const numericText = text.replace(/[^0-9]/g, '');
    if (numericText !== value) {
      onChangeText(numericText);
    }
  }, [value, onChangeText]);

  const persianText = useMemo(() => {
    if (numValue.length > 0 && numToPersian) {
      return numToPersian(numValue);
    }
    return '';
  }, [numValue, numToPersian]);

  return (
    <TouchableOpacity 
      activeOpacity={1} 
      style={{ flex: 1 }}
      onPress={handlePress}
    >
      <View style={[styles.floatingContainer, isFocused && styles.floatingContainerFocused]}>
        <Animated.View 
          style={[
            styles.floatingLabelWrapper,
            {
              top: labelTop,
              paddingHorizontal: labelPaddingHorizontal,
            }
          ]}
        >
          <Animated.Text 
            style={[
              styles.floatingLabel,
              {
                fontSize: labelFontSize,
                color: labelColor,
              }
            ]}
          >
            {field.value}
            {isRequired && <Text style={styles.required}> *</Text>}
            {field.unit && <Text style={styles.floatingLabelUnit}> ({field.unit})</Text>}
          </Animated.Text>
        </Animated.View>
        
        <View style={styles.floatingInputRow}>
          {displayValue.length > 0 && (
            <TouchableOpacity 
              onPress={handleClear}
              style={styles.floatingClearButton}
              activeOpacity={0.7}
            >
              <Icon name="close-circle" size={22} color="#999" />
            </TouchableOpacity>
          )}
          
          <TextInput
            ref={inputRef}
            style={styles.floatingInput}
            placeholder=""
            placeholderTextColor="transparent"
            keyboardType="numeric"
            value={formattedDisplayValue} // ← نمایش با کاما
            onChangeText={handleChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              if (onBlur) onBlur();
            }}
            textAlign="right"
            pointerEvents="none"
          />
        </View>
      </View>

      <View style={styles.floatingHint}>
        <Text style={styles.floatingHintText}>
          {persianText}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// ==================== کامپوننت آپلود عکس ====================
export const ImageUploader = ({ 
  images, 
  onAddImage, 
  onOpenCamera,
  onDeleteImage, 
  onSetMainImage,
  onOpenPreview,
}) => {
  const { isOpen, onOpen, onClose } = useDisclose();

  const renderImages = () => {
    return images.map((img, index) => (
      <TouchableOpacity key={img.uri} onPress={() => onOpenPreview(img)}>
        <ImageBackground source={{ uri: img.uri }} style={styles.imageThumbnail}>
          {index === 0 && (
            <View style={styles.mainImageBadge}>
              <Text style={styles.mainImageText}>عکس اصلی</Text>
            </View>
          )}
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => onDeleteImage(img)}
          >
            <Icon name="close-circle" size={24} color="red" />
          </TouchableOpacity>
        </ImageBackground>
      </TouchableOpacity>
    ));
  };

  return (
    <View>
      <Text style={styles.sectionTitle}>عکس های ملک</Text>
      <Text style={styles.sectionSubtitle}>
        ملک هایی که عکس های با کیفیتی دارند در آجر تا ۵ برابر بیشتر دیده میشوند
      </Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {images.length < 11 && (
          <TouchableOpacity onPress={onOpen} style={styles.addButton}>
            <Icon name="image-outline" size={50} color="gray" />
          </TouchableOpacity>
        )}
        {renderImages()}
      </ScrollView>

      <Actionsheet isOpen={isOpen} onClose={onClose}>
        <Actionsheet.Content>
          <Actionsheet.Item>
            <Box width={80} style={{ margin: 5, justifyContent: 'center' }}>
              <Button onPress={() => { onAddImage(); onClose(); }} size="lg" variant="outline">
                انتخاب از گالری
              </Button>
            </Box>
          </Actionsheet.Item>
          <Actionsheet.Item>
            <Box width={80} style={{ margin: 5, justifyContent: 'center' }}>
              <Button onPress={() => { onOpenCamera(); onClose(); }} size="lg" variant="outline">
                عکس از دوربین
              </Button>
            </Box>
          </Actionsheet.Item>
        </Actionsheet.Content>
      </Actionsheet>
    </View>
  );
};

// ==================== کامپوننت آپلود ویدیو ====================
export const VideoUploader = ({ 
  videos, 
  onAddVideo, 
  onDeleteVideo,
  onOpenPreview,
  videoModalVisible,
  selectedVideo,
  onCloseVideoPreview,
  paused,
  showTrimmer,
  selectedVideoUri,
  onTrimmedAndCompressed,
  onCloseTrimmer,
  isVideoUploading,
  videoUploadProgress,
  currentUploadVideoUri,
  onCancelUpload,
  onUploadVideo,
}) => {
  const renderVideos = () => {
    return videos.map((vd) => (
      <TouchableOpacity key={vd.uri} onPress={() => onOpenPreview(vd)}>
        <ImageBackground source={{ uri: vd.uri }} style={styles.imageThumbnail}>
          <Icon name="play-circle" size={40} color="white" style={{ position: 'absolute', top: 30, left: 30 }} />
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => onDeleteVideo(vd)}
          >
            <Icon name="close-circle" size={24} color="red" />
          </TouchableOpacity>
        </ImageBackground>
      </TouchableOpacity>
    ));
  };

  return (
    <View>
      <Text style={styles.sectionTitle}>ویدیوهای ملک</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity onPress={onAddVideo} style={styles.addButton}>
          <Icon name="videocam" size={50} color="gray" />
        </TouchableOpacity>
        {renderVideos()}
      </ScrollView>

      {isVideoUploading && currentUploadVideoUri && (
        <View style={styles.videoUploadProgressContainer}>
          <View style={styles.videoUploadProgressRow}>
            <Text style={styles.videoUploadProgressText}>
              در حال آپلود ویدیو...
            </Text>
            <TouchableOpacity onPress={onCancelUpload} style={styles.videoUploadCancelButton}>
              <Icon name="close-circle" size={20} color="#ff6b6b" />
            </TouchableOpacity>
          </View>
          <View style={styles.videoUploadProgressBar}>
            <View style={[
              styles.videoUploadProgressFill,
              { width: `${videoUploadProgress || 0}%` }
            ]} />
          </View>
          <Text style={styles.videoUploadProgressPercent}>
            {videoUploadProgress || 0}%
          </Text>
        </View>
      )}

      <Modal
        isVisible={showTrimmer}
        onBackdropPress={onCloseTrimmer}
        style={{ justifyContent: 'center', margin: 0 }}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        backdropOpacity={0.6}
      >
        <View style={styles.trimmerModalContainer}>
          <View style={styles.trimmerModalContent}>
            <View style={styles.trimmerHeader}>
              <Text style={styles.trimmerModalTitle}>ویرایش ویدیو</Text>
              <TouchableOpacity onPress={onCloseTrimmer} style={styles.trimmerCloseButton}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.trimmerModalSubtitle}>
              ویدیو را کوتاه کنید یا برای فشرده‌سازی تایید کنید
            </Text>
            
            {selectedVideoUri && (
              <VideoTrimmer
                videoUri={selectedVideoUri}
                onTrimmedAndCompressed={onTrimmedAndCompressed}
                onUploadVideo={onUploadVideo}
              />
            )}
          </View>
        </View>
      </Modal>

      <Modal
        isVisible={videoModalVisible}
        onBackdropPress={onCloseVideoPreview}
        style={{ justifyContent: 'center', margin: 20 }}
      >
        <View style={styles.videoModalContainer}>
          <View style={styles.videoModalContent}>
            <View style={styles.videoPreviewHeader}>
              <Text style={styles.videoPreviewTitle}>پیش‌نمایش ویدیو</Text>
              <TouchableOpacity onPress={onCloseVideoPreview}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            {selectedVideo && (
              <Video
                source={{ uri: selectedVideo.uri }}
                style={styles.videoPlayer}
                controls
                resizeMode="contain"
                paused={paused}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ==================== کامپوننت فیلدهای ملک ====================
export const PropertyFields = ({ 
  normalFields, 
  tickFields, 
  predefineFields,
  properties,
  loading,
  onAddProperty,
  onRemoveProperty,
  onUpdateProperty,
  onUpsertProperty,
  formatNumber,
  numToPersian,
}) => {
  if (loading) {
    return (
      <View style={styles.spinnerView}>
        <ActivityIndicator size="large" color="#a92b31" />
      </View>
    );
  }

  const renderNormalFields = () => {
    return normalFields.map((fl) => {
      const existing = properties.find((p) => p.name === fl.value);
      const currentValue = existing ? String(existing.value) : '';
  
      // ==================== useCallback برای handleChangeText ====================
      const handleChangeText = useCallback((text) => {
        const numericText = text.replace(/[^0-9]/g, '');
        
        if (numericText.length > 0) {
          if (numericText !== currentValue) {
            onUpsertProperty({
              name: fl.value,
              value: numericText,
              kind: 1,
              special: fl.special,
              order: fl.sort,
            });
          }
        } else {
          onRemoveProperty(fl.value);
        }
      }, [currentValue, fl.value, fl.special, fl.sort, onUpsertProperty, onRemoveProperty]);
  
      return (
        <NormalFieldInput
          key={fl.value}
          field={fl}
          value={currentValue}
          onChangeText={handleChangeText}
          numToPersian={numToPersian}
          isRequired={fl.special === 1}
          formatNumber={formatNumber}
        />
      );
    });
  };

  const renderTickFields = () => {
    return tickFields.map((fl) => {
      const isChecked = properties.find((p) => p.name === fl.value);
      return (
        <TouchableOpacity
          key={fl.id}
          style={isChecked ? styles.checkboxsWrapper : styles.uncheckboxsWrapper}
          onPress={() => {
            if (isChecked) {
              onRemoveProperty(fl.value);
            } else {
              onAddProperty({ name: fl.value, value: 1, kind: 2 });
            }
          }}
        >
          <View style={styles.checkboxsChecked}>
            <Icon
              style={{ color: isChecked ? '#f9f9f9' : '#555', fontSize: 24 }}
              name={isChecked ? 'ios-checkbox' : 'stop-outline'}
            />
          </View>
          <Text style={{ fontWeight: '600', padding: 10, color: isChecked ? '#f9f9f9' : '#333' }}>
            {fl.value}
          </Text>
        </TouchableOpacity>
      );
    });
  };

  const renderPredefineFields = () => {
    return predefineFields.map((fl) => (
      <View key={fl.id} style={styles.predefined_Wrapper}>
        <View>
          <Text style={{ padding: 10, fontWeight: '600', textAlign: 'right' }}>{fl.value}</Text>
          <Select
            minWidth="100%"
            placeholder="انتخاب کنید"
            placeholderTextColor="gray.500"
            style={{ fontFamily: 'iransans', fontSize: 16 }}
            onValueChange={(value) => onUpdateProperty(fl.value, value)}
            _actionSheet={{
              _backdrop: {
                bg: 'transparent',
              },
              _header: {
                bg: 'white',
                borderBottomWidth: 1,
                borderBottomColor: '#bc323b',
                paddingVertical: 16,
              },
              _title: {
                color: '#333',
                fontSize: 18,
                fontWeight: 'bold',
                fontFamily: 'iransans',
                textAlign: 'center',
              },
              _body: {
                bg: 'white',
              },
            }}
            _item={{
              justifyContent: 'center',
              alignItems: 'center',
              _text: {
                textAlign: 'center',
                fontFamily: 'iransans',
                fontSize: 16,
                color: '#333',
              },
            }}
            _selectedItem={{
              justifyContent: 'center',
              alignItems: 'center',
              bg: '#fef0f1',
              _text: {
                textAlign: 'center',
                fontFamily: 'iransans',
                fontSize: 16,
                fontWeight: 'bold',
                color: '#a92b31',
              },
            }}
          >
            <Select.Item 
              disabled 
              value="" 
              label="-"
              _text={{
                textAlign: 'center',
                fontFamily: 'iransans',
                color: '#999',
              }}
            />
            {fl.varchars && fl.varchars.map((vr) => (
              <Select.Item 
                key={vr.id} 
                label={vr.value} 
                value={vr.value}
                _text={{
                  textAlign: 'center',
                  fontFamily: 'iransans',
                  color: '#333',
                }}
              />
            ))}
          </Select>
        </View>
      </View>
    ));
  };

  return (
    <>
      {renderNormalFields()}
      {renderTickFields()}
      {renderPredefineFields()}
    </>
  );
};

// ==================== کامپوننت توضیحات ====================
export const DescriptionInput = ({ 
  description, 
  setDescription, 
  note, 
  setNote,
  showDescription = true,
  showNote = true,
}) => {
  return (
    <>
      {showDescription && (
        <TextArea
          h="auto"
          minH={120}
          placeholder="توضیحات : این توضیحات برای مشتری و دیگران قابل مشاهده خواهد بود"
          w="auto"
          value={description}
          onChangeText={setDescription}
          backgroundColor="white"
          borderWidth={0.5}
          borderColor="#d0d0d0"
          borderRadius={10}
          padding={4}
          paddingTop={8}
          paddingBottom={8}
          paddingHorizontal={14}
          marginTop={8}
          marginBottom={8}
          marginLeft={3}
          marginRight={3}
          fontFamily="iransans"
          fontSize={16}
          textAlignVertical="top"
          _focus={{
            borderColor: '#a92b31',
            borderWidth: 2,
            backgroundColor: 'white',
          }}
        />
      )}

      {showNote && (
        <TextArea
          h="auto"
          minH={120}
          placeholder="یادداشت خصوصی : فقط توسط شما قابل مشاهده خواهد بود ، مانند نام مالک ، مقدار کمسیون توافقی و غیره"
          w="auto"
          value={note}
          onChangeText={setNote}
          backgroundColor="white"
          borderWidth={1}
          borderColor="#d0d0d0"
          borderRadius={10}
          padding={4}
          paddingTop={8}
          paddingBottom={8}
          paddingHorizontal={14}
          marginTop={8}
          marginBottom={8}
          marginLeft={3}
          marginRight={3}
          fontFamily="iransans"
          fontSize={16}
          textAlignVertical="top"
          _focus={{
            borderColor: '#a92b31',
            borderWidth: 2,
            backgroundColor: 'white',
          }}
        />
      )}
    </>
  );
};

// ==================== کامپوننت هدر ====================
export const Header = ({ title, onBackPress }) => {
  return (
    <View style={styles.headerContainer}>
      <HStack px="4" py="3" justifyContent="space-between" alignItems="center" w="100%">
        <TouchableOpacity onPress={onBackPress}>
          <Icon name="close" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ثبت ملک در آجر</Text>
      </HStack>
      <Divider />
    </View>
  );
};

// ==================== کامپوننت دکمه ارسال ====================
export const SubmitButton = ({ onPress, title, loading }) => {
  return (
    <View style={styles.submitButtonWrapper}>
      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={onPress}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <View style={styles.submitButtonContent}>
            <Icon name="checkmark-circle-outline" size={22} color="white" style={styles.submitButtonIcon} />
            <Text style={styles.submitButtonText}>{title || 'ثبت ملک'}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

// ==================== کامپوننت دکمه مرحله بعد ====================
export const NextStepButton = ({ onPress, title, loading }) => {
  return (
    <View style={styles.nextStepButtonWrapper}>
      <TouchableOpacity
        style={[styles.nextStepButton, loading && styles.nextStepButtonDisabled]}
        onPress={onPress}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <View style={styles.nextStepButtonContent}>
            <Text style={styles.nextStepButtonText}>{title || 'مرحله بعد'}</Text>
            <Icon name="chevron-forward-outline" size={24} color="white" />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};