import React, { useState, useRef, useEffect } from 'react';
import { View, ScrollView, Text, BackHandler, PermissionsAndroid, TouchableOpacity,Alert,ActivityIndicator } from 'react-native';
import { FormControl, useToast, Box } from 'native-base';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Progress from 'react-native-progress';
import axios from 'axios';
import ImagePicker from 'react-native-image-crop-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
// import Spinner from 'react-native-spinkit';

import styles from './newworkerparts/styles';
import {
  useCategories,
  useFields,
  usePropertyForm,
  useImageManager,
  useVideoManager,
  useUpload,
  useDraft,
} from './newworkerparts/hooks';
import {
  CategorySelector,
  LocationSelector,
  TitleInput,
  ImageUploader,
  VideoUploader,
  PropertyFields,
  DescriptionInput,
  SubmitButton,
  StepIndicator,
  NextStepButton,
} from './newworkerparts/components';
import {
  CategoryModal,
  ImagePreviewModal,
  AlertModal,
  NoImageAlertModal,
  AddressModal,
  CloseModal,
} from './newworkerparts/modals';

const NewWorker = ({ route, navigation }) => {
  const toast = useToast();
  const inputRef = useRef(null);
  const [cellphone, setCellphone] = useState('000');
  
  const { mode, propertyId } = route.params || {};
  
  const [currentStep, setCurrentStep] = useState(1);
  
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryModalOpened, setCategoryModalOpened] = useState(false);
  
  const [showAlert, setShowAlert] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showNoImageAlert, setShowNoImageAlert] = useState(false);
  const [noImageVerified, setNoImageVerified] = useState(false);
  const [paused, setPaused] = useState(false);
  
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressData, setAddressData] = useState(null);

  const isFocused = useIsFocused();

  const { allCategories, selectedCategory, loadingCategories, catId, selectCategory } = useCategories();
  const { normalFields, predefineFields, tickFields, loadingFields } = useFields(catId);
  const { 
    properties, 
    title, 
    setTitle, 
    description, 
    setDescription, 
    note, 
    setNote, 
    addProperty, 
    removeProperty, 
    updateProperty,
    upsertProperty, 
  } = usePropertyForm();
  
  const { 
    images, 
    selectedImage, 
    isImageModalVisible, 
    addImages, 
    deleteImage, 
    setMainImage, 
    openImagePreview, 
    closeImagePreview 
  } = useImageManager();
  
  const { 
    videos, 
    selectedVideo, 
    videoModalVisible, 
    selectedVideoUri,
    showTrimmer,
    addVideo, 
    deleteVideo, 
    openVideoPreview, 
    closeVideoPreview,
    handleVideoSelected,
    handleTrimmedAndCompressed,
    closeTrimmer,
  } = useVideoManager();
  
  const { beginUpload, uploadProgress, startUpload, updateProgress, finishUpload } = useUpload();

  const {
    draftId,
    draftData,
    isLoadingDraft,
    isExistingDraft,
    isEditMode,
    isVideoUploading,
    uploadProgress: videoUploadProgress,
    currentUploadVideoUri,
    loadOrCreateDraft,
    updateDraftData,
    uploadImage,
    uploadVideo,
    deleteImage: deleteImageFromDraft,
    deleteVideo: deleteVideoFromDraft,
    cancelUpload,
    finalize,
    deleteDraftData,
  } = useDraft({ mode, propertyId, categoryId: catId, navigation });

  useEffect(() => {
    const initDraft = async () => {
      if (!loadingCategories) {
        const formData = {
          title,
          description,
          note,
          properties,
        };
        await loadOrCreateDraft(formData);
      }
    };
    initDraft();
  }, [loadingCategories]);

  useEffect(() => {
    if (draftData && isExistingDraft) {
      // Pre-fill form with draft data
      if (draftData.name) setTitle(draftData.name);
      if (draftData.description) setDescription(draftData.description);
      if (draftData.note) setNote(draftData.note);
      
      // Parse properties
      if (draftData.json_properties) {
        try {
          const parsedProps = JSON.parse(draftData.json_properties);
          parsedProps.forEach(prop => {
            upsertProperty(prop);
          });
        } catch (e) {
          console.log('Error parsing draft properties:', e);
        }
      }
      
      // ==================== ADD THE DEBUG CODE HERE ====================
      if (draftData.images && draftData.images.length > 0) {
        console.log('✅ Draft images found:', draftData.images.length);
        draftData.images.forEach(img => {
          console.log('📸 Image URL from API:', img.url);
          console.log('📁 Image filepath:', img.filepath);
          console.log('🆔 Image ID:', img.id);
          
          // Make sure we have a valid URL
          let imageUrl = img.url;
          if (!imageUrl || !imageUrl.startsWith('http')) {
            imageUrl = `https://api.ajur.app/public/workers/images/${img.filepath}`;
          }
          
          addImages([{ 
            uri: imageUrl, 
            mime: 'image/jpeg', 
            id: img.id 
          }]);
        });
      } else {
        console.log('❌ No images in draft');
      }
      // ==================== END OF DEBUG CODE ====================
      
      // Load videos
      if (draftData.videos && draftData.videos.length > 0) {
        draftData.videos.forEach(video => {
          addVideo({ 
            uri: video.url || `https://api.ajur.app/public/workers/videos/${video.filepath}`, 
            mime: 'video/mp4', 
            id: video.id 
          });
        });
      }
      
      // Load category
      if (draftData.category_id) {
        const cat = allCategories.find(c => c.id === draftData.category_id);
        if (cat) {
          selectCategory(cat);
        }
      }
    }
  }, [draftData, isExistingDraft]);

  useEffect(() => {
    const saveDraft = async () => {
      if (draftId && !isEditMode) {
        await updateDraftData({
          title,
          description,
          note,
          properties,
          category_id: catId,
        });
      }
    };
    
    const timer = setTimeout(saveDraft, 1000);
    return () => clearTimeout(timer);
  }, [title, description, note, properties, catId, draftId]);

  useEffect(() => {
    if (isFocused) {
      try {
        const parent = navigation.getParent();
        if (parent) {
          parent.setOptions({
            tabBarStyle: { display: 'none', height: 0 },
            tabBarVisible: false,
          });
        }
        
        const grandParent = navigation.getParent()?.getParent();
        if (grandParent) {
          grandParent.setOptions({
            tabBarStyle: { display: 'none', height: 0 },
            tabBarVisible: false,
          });
        }
      } catch (e) {
        console.log('Error hiding tab bar:', e);
      }
    }

    return () => {
      try {
        const parent = navigation.getParent();
        if (parent) {
          parent.setOptions({
            tabBarStyle: { display: 'flex', height: undefined },
            tabBarVisible: true,
          });
        }
        
        const grandParent = navigation.getParent()?.getParent();
        if (grandParent) {
          grandParent.setOptions({
            tabBarStyle: { display: 'flex', height: undefined },
            tabBarVisible: true,
          });
        }
      } catch (e) {
        console.log('Error showing tab bar:', e);
      }
    };
  }, [isFocused, navigation]);

  useEffect(() => {
    AsyncStorage.getItem('cellphone').then(phone => setCellphone(phone));
  }, []);

  useEffect(() => {
    if (currentStep === 2 && !selectedCategory && !categoryModalOpened && !loadingCategories) {
      setCategoryModalOpened(true);
      setShowCategoryModal(true);
    }
  }, [currentStep, selectedCategory, loadingCategories, categoryModalOpened]);

  useEffect(() => {
    if (noImageVerified) {
      handleSubmit();
    }
  }, [noImageVerified]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      setShowCloseModal(true);
      return true;
    });
    return () => backHandler.remove();
  }, []);

  const requestCameraPermission = async () => {
    try {
      const hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );
      if (hasPermission) return true;
      
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'This app needs access to your camera to take photos.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  };

  const pickImages = () => {
    ImagePicker.openPicker({
      multiple: true,
      mediaType: 'photo',
      compressImageMaxWidth: 1080,
      compressImageMaxHeight: 1080,
      compressImageQuality: 1,
      forceJpg: true,
      includeExif: true,
      waitAnimationEnd: false,
    })
      .then(async (selectedImages) => {
        const processedImages = selectedImages.map((img) => ({
          uri: img.path,
          width: img.width,
          height: img.height,
          mime: img.mime || 'image/jpeg',
        }));
        
        addImages(processedImages);
        
        for (const img of processedImages) {
          try {
            await uploadImage(img.uri, img.mime);
            console.log('Image uploaded to draft:', img.uri);
          } catch (error) {
            console.error('Error uploading image to draft:', error);
            deleteImage(img);
            toast.show({
              render: () => (
                <Box bg="red.700" px="15" py="3" rounded="md" mb={5}>
                  <Text style={{ color: 'white', fontSize: 16 }}>
                    خطا در آپلود عکس
                  </Text>
                </Box>
              ),
            });
          }
        }
      })
      .catch(error => {
        console.log('Error picking images:', error);
        if (error.message !== 'User cancelled image selection') {
          toast.show({
            render: () => (
              <Box bg="red.700" px="15" py="3" rounded="md" mb={5}>
                <Text style={{ color: 'white', fontSize: 16 }}>
                  خطا در انتخاب عکس
                </Text>
              </Box>
            ),
          });
        }
      });
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;
    try {
      const image = await ImagePicker.openCamera({
        width: 1080,
        height: 1080,
        cropping: false,
        includeBase64: false,
        compressImageQuality: 0.8,
      });
      const processedImage = {
        uri: image.path,
        width: image.width,
        height: image.height,
        mime: image.mime || 'image/jpeg',
      };
      
      addImages([processedImage]);
      
      try {
        await uploadImage(processedImage.uri, processedImage.mime);
        console.log('Image uploaded to draft:', processedImage.uri);
      } catch (error) {
        console.error('Error uploading image to draft:', error);
        deleteImage(processedImage);
        toast.show({
          render: () => (
            <Box bg="red.700" px="15" py="3" rounded="md" mb={5}>
              <Text style={{ color: 'white', fontSize: 16 }}>
                خطا در آپلود عکس
              </Text>
            </Box>
          ),
        });
      }
    } catch (error) {
      if (error.message !== 'User cancelled image selection') {
        console.log('Error opening camera:', error);
      }
    }
  };

  // ==================== Video Picker Functions ====================
// ==================== Video Picker Functions ====================
const pickVideos = () => {
  console.log('pickVideos called');
  ImagePicker.openPicker({
    mediaType: 'video',
  })
    .then(async (video) => {
      console.log('Video picked:', video);
      const newVideo = {
        uri: video.path,
        mime: video.mime || 'video/mp4',
        width: video.width || 1080,
        height: video.height || 1080,
      };
      
      // ==================== THIS IS THE KEY ====================
      // Call handleVideoSelected to open the trimmer
      // Instead of uploading directly
      handleVideoSelected(newVideo);
      
      // The upload will happen after compression in VideoTrimmer
    })
    .catch(error => {
      console.log('Error picking video:', error);
      const errorMessage = error?.message || error?.toString() || 'خطای ناشناخته';
      if (errorMessage !== 'User cancelled image selection') {
        toast.show({
          render: () => (
            <Box bg="red.700" px="15" py="3" rounded="md" mb={5}>
              <Text style={{ color: 'white', fontSize: 16 }}>
                خطا در انتخاب ویدیو: {errorMessage}
              </Text>
            </Box>
          ),
        });
      }
    });
};

  const handleSelectCategory = (category) => {
    selectCategory(category);
    setCategoryModalOpened(true);
    setShowCategoryModal(false);
    
    if (draftId) {
      updateDraftData({ category_id: category.id });
    }
  };

  const handleAddressConfirm = (address) => {
    setAddressData(address);
    setShowAddressModal(false);
    
    if (draftId) {
      updateDraftData({ address: address });
    }
  };

  const handleClose = () => {
    setShowCloseModal(true);
  };

  const handleCloseSave = async () => {
    setShowCloseModal(false);
    if (draftId) {
      await updateDraftData({
        title,
        description,
        note,
        properties,
        category_id: catId,
        address: addressData,
      });
    }
    navigation.goBack();
  };

  const handleCloseDelete = async () => {
    setShowCloseModal(false);
    if (draftId) {
      await deleteDraftData();
    }
    navigation.goBack();
  };

  const handleCloseCancel = () => {
    setShowCloseModal(false);
  };

  const handleBackConfirm = () => {
    setShowAlert(false);
    navigation.goBack();
  };

  const handleNoImageConfirm = () => {
    setShowNoImageAlert(false);
    setNoImageVerified(true);
  };

  const goToStep2 = () => {
    if (images.length === 0) {
      toast.show({
        render: () => (
          <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
            <Text style={{ color: 'white', fontSize: 16 }}>
              لطفا حداقل یک عکس انتخاب کنید
            </Text>
          </Box>
        ),
      });
      return;
    }
    if (!title || title.length < 3) {
      toast.show({
        render: () => (
          <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
            <Text style={{ color: 'white', fontSize: 16 }}>
              عنوان باید حداقل ۳ حرف باشد
            </Text>
          </Box>
        ),
      });
      return;
    }
    if (!description || description.length < 10) {
      toast.show({
        render: () => (
          <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
            <Text style={{ color: 'white', fontSize: 16 }}>
              لطفا توضیحات کامل‌تری وارد کنید (حداقل ۱۰ حرف)
            </Text>
          </Box>
        ),
      });
      return;
    }
    setCurrentStep(2);
  };

  const goToStep1 = () => {
    setCurrentStep(1);
  };

  // ==================== Submit Function ====================
// ==================== Submit Function ====================
const handleSubmit = async () => {
  // 1. Check video uploading
  if (isVideoUploading) {
    toast.show({
      render: () => (
        <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
          <Text style={{ color: 'white', fontSize: 16 }}>
            لطفا تا پایان آپلود ویدیو صبر کنید
          </Text>
        </Box>
      ),
    });
    return;
  }

  // 2. Check category
  if (!selectedCategory) {
    setShowCategoryModal(true);
    toast.show({
      render: () => (
        <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
          <Text style={{ color: 'white', fontSize: 16 }}>لطفا دسته بندی را انتخاب کنید</Text>
        </Box>
      ),
    });
    return;
  }

  // 3. Check address
  if (!addressData) {
    toast.show({
      render: () => (
        <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
          <Text style={{ color: 'white', fontSize: 16 }}>لطفا موقعیت ملک را انتخاب کنید</Text>
        </Box>
      ),
    });
    return;
  }

  // 4. Check fields loaded
  if (!normalFields || normalFields.length === 0) {
    toast.show({
      render: () => (
        <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
          <Text style={{ color: 'white', fontSize: 16 }}>
            لطفا ابتدا دسته بندی را انتخاب کنید تا فیلدها بارگذاری شوند
          </Text>
        </Box>
      ),
    });
    return;
  }

  // 5. Check required fields
  const requiredFields = normalFields.filter(f => f.special === 1);
  const missingRequired = requiredFields.filter(
    f => !properties.some(p => p.name === f.value && p.value && p.value !== '')
  );

  if (missingRequired.length > 0) {
    const missingNames = missingRequired.map(f => f.value).join('، ');
    toast.show({
      render: () => (
        <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
          <Text style={{ color: 'white', fontSize: 16 }}>
            لطفا فیلدهای ستاره دار را پر کنید: {missingNames}
          </Text>
        </Box>
      ),
    });
    return;
  }

  // 6. Update draft
  if (draftId) {
    try {
      await updateDraftData({
        title,
        description,
        note,
        properties,
        category_id: catId,
        address: addressData,
      });
    } catch (error) {
      console.error('Error updating draft:', error);
      toast.show({
        render: () => (
          <Box bg="red.700" px="15" py="3" rounded="md" mb={5}>
            <Text style={{ color: 'white', fontSize: 16 }}>
              خطا در ذخیره پیش‌نویس
            </Text>
          </Box>
        ),
      });
      return;
    }
  } else {
    toast.show({
      render: () => (
        <Box bg="orange.700" px="15" py="3" rounded="md" mb={5}>
          <Text style={{ color: 'white', fontSize: 16 }}>
            خطا: شناسه پیش‌نویس یافت نشد
          </Text>
        </Box>
      ),
    });
    return;
  }

  // 7. Final submit
  await submitPropertyWithAddress(addressData);
};

  const submitPropertyWithAddress = async (address) => {
    try {
      startUpload();
      const token = await AsyncStorage.getItem('id_token');
      
      if (draftId) {
        const finalized = await finalize({
          category_id: catId,
          title,
          description,
          note,
          properties,
          phone: cellphone,
        });
        const workerId = finalized?.id || draftId;
        
        await submitLocation(token, workerId, address);
        
        finishUpload();
        navigation.navigate('SingleUpgrade', { worker_id: workerId });
        return;
      }

      const formData = new FormData();
      
      images.forEach((img, index) => {
        formData.append('upload[]', {
          uri: img.uri,
          name: `image_${Date.now()}_${index}.jpg`,
          type: img.mime || 'image/jpeg',
        });
      });

      if (videos.length > 0) {
        videos.forEach((video, index) => {
          formData.append('videos[]', {
            uri: video.uri,
            name: `video_${Date.now()}_${index}.mp4`,
            type: video.mime || 'video/mp4',
          });
        });
      } else {
        formData.append('videos[]', null);
      }

      const response = await axios.post(
        'https://api.ajur.app/api/post-model-with-images',
        formData,
        {
          params: {
            token,
            category_id: catId,
            phone: cellphone,
            title,
            description,
            note,
            properties: JSON.stringify(properties),
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.floor((progressEvent.loaded * 100) / progressEvent.total);
            updateProgress(progress);
          },
        }
      );

      const workerId = response.data.worker.id;
      await submitLocation(token, workerId, address);
      finishUpload();
      navigation.navigate('SingleUpgrade', { worker_id: workerId });
      
    } catch (error) {
      console.error('Error submitting property:', error);
      finishUpload();
      toast.show({
        render: () => (
          <Box bg="red.700" px="15" py="3" rounded="md" mb={5}>
            <Text style={{ color: 'white', fontSize: 16 }}>
              {error.response?.data?.message || 'خطا در ارسال اطلاعات'}
            </Text>
          </Box>
        ),
      });
    }
  };

  const submitLocation = async (token, workerId, address) => {
    try {
      const response = await axios({
        method: 'post',
        url: 'https://api.ajur.app/api/post-model-location',
        timeout: 1000 * 35,
        params: {
          token: token,
          lat: 35.6995,
          long: 51.3379,
          worker_id: workerId,
          region: address.region || '',
          neighbourhood: address.neighbourhood,
          city: address.city,
          municipality_zone: address.municipality_zone || '',
          state: address.state || '',
          formatted: address.formatted
        },
      });

      if (response.data.status == "200") {
        toast.show({
          render: () => (
            <Box bg="green.500" px="15" py="3" rounded="md" mb={5}>
              <Text style={{ color: 'white', fontSize: 16 }}>
                آگهی شما با موفقیت ثبت شد
              </Text>
            </Box>
          ),
        });
      }
    } catch (error) {
      console.error('Location API Error:', error);
      throw error;
    }
  };

  const formatCategoryName = (name) => {
    if (!name) return '';
    return name.replace(/خرید/g, 'فروش');
  };

  const formatLocationDisplay = (address) => {
    if (!address) return null;
    return {
      city: address.city,
      neighbourhood: address.neighbourhood,
      formatted: address.formatted
    };
  };

  const numToPersianForField = (num) => {
    if (!num || num === '') return '';
    const number = Number(num);
    if (isNaN(number) || number === 0) return '';
    
    const persianNumbers = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
    const tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
    const teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
    const hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
    const units = ['', 'هزار', 'میلیون', 'میلیارد'];

    const splitNumber = (number) => {
      let result = [];
      while (number > 0) {
        result.push(number % 1000);
        number = Math.floor(number / 1000);
      }
      return result;
    };

    const threeDigitToWords = (number) => {
      let result = [];
      const hundredPart = Math.floor(number / 100);
      const remainder = number % 100;

      if (hundredPart > 0) result.push(hundreds[hundredPart]);
      if (remainder >= 10 && remainder < 20) {
        result.push(teens[remainder - 10]);
      } else {
        const tenPart = Math.floor(remainder / 10);
        const unitPart = remainder % 10;
        if (tenPart > 0) result.push(tens[tenPart]);
        if (unitPart > 0) result.push(persianNumbers[unitPart]);
      }
      return result.join(' و ');
    };

    const groups = splitNumber(number);
    let words = [];
    groups.forEach((group, index) => {
      if (group > 0) {
        const groupWord = threeDigitToWords(group);
        const unit = units[index];
        words.unshift(unit ? `${groupWord} ${unit}` : groupWord);
      }
    });
    return words.join(' و ').trim();
  };

  if (beginUpload) {
    return (
      <View style={styles.progress_wrapper}>
        <Progress.Bar width={350} progress={uploadProgress / 100} color="#a92b31" showsText={true} />
      </View>
    );
  }

  if (isLoadingDraft) {
    return (
      <View style={styles.progress_wrapper}>
       
        <ActivityIndicator size="small" color="white" />
        <Text style={{ marginTop: 10, fontSize: 16, color: '#666' }}>در حال بارگذاری...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <StepIndicator 
        currentStep={currentStep} 
        onClose={handleClose} 
        isEditMode={isEditMode}
        isDraft={isExistingDraft}
      />

      <ScrollView 
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 10 }}
      >
        <View style={{ backgroundColor: 'white' }}>
          <FormControl>
            {currentStep === 1 && (
              <>
                <TitleInput ref={inputRef} value={title} onChangeText={setTitle} />

                <ImageUploader
                  images={images}
                  onAddImage={pickImages}
                  onOpenCamera={openCamera}
                  onDeleteImage={deleteImage}
                  onSetMainImage={setMainImage}
                  onOpenPreview={openImagePreview}
                />

                <DescriptionInput
                  description={description}
                  setDescription={setDescription}
                  note={note}
                  setNote={setNote}
                  showNote={false}
                />
                <View style={{ height: 110 }} />
              </>
            )}

            {currentStep === 2 && (
              <>
                <CategorySelector
                  selectedCategory={selectedCategory}
                  onPress={() => {
                    setCategoryModalOpened(true);
                    setShowCategoryModal(true);
                  }}
                  formatCategoryName={formatCategoryName}
                />


<VideoUploader
  videos={videos}
  onAddVideo={pickVideos}
  onDeleteVideo={deleteVideo}
  onOpenPreview={openVideoPreview}
  onCloseVideoPreview={closeVideoPreview}
  videoModalVisible={videoModalVisible}
  selectedVideo={selectedVideo}
  paused={paused}
  showTrimmer={showTrimmer}
  selectedVideoUri={selectedVideoUri}
  onTrimmedAndCompressed={handleTrimmedAndCompressed}
  onCloseTrimmer={closeTrimmer}
  isVideoUploading={isVideoUploading}
  videoUploadProgress={videoUploadProgress}
  currentUploadVideoUri={currentUploadVideoUri}
  onCancelUpload={cancelUpload}
  onUploadVideo={uploadVideo} // ← This must be passed
/>

                <LocationSelector
                  selectedLocation={formatLocationDisplay(addressData)}
                  onPress={() => setShowAddressModal(true)}
                />

                <Text style={styles.sectionTitle}>مشخصات ملک</Text>
                <Text style={styles.sectionSubtitle}>
                  فقط فیلدهایی که ستاره دارند اجباری میباشند، ولی با پر کردن هرچه بیشتر اطلاعات ملکی
                  شانس نمایش ملک خود به مشتری را بالا میبرید و به هوش مصنوعی آجر امکان پردازش بهتری میدهید
                </Text>

                <PropertyFields
                  normalFields={normalFields}
                  tickFields={tickFields}
                  predefineFields={predefineFields}
                  properties={properties}
                  loading={loadingFields}
                  onAddProperty={addProperty}
                  onRemoveProperty={removeProperty}
                  onUpdateProperty={updateProperty}
                  onUpsertProperty={upsertProperty}
                  formatNumber={(num) => num?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  numToPersian={numToPersianForField}
                />

                <DescriptionInput
                  description={description}
                  setDescription={setDescription}
                  note={note}
                  setNote={setNote}
                  showDescription={false}
                />

                <View style={{ flexDirection: 'row', marginHorizontal: 10, marginBottom: 20 }}>
                  <TouchableOpacity style={styles.backStepButton} onPress={goToStep1}>
                    <Icon name="chevron-back-outline" size={24} color="#a92b31" />
                    <Text style={styles.backStepButtonText}>مرحله قبل</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </FormControl>
        </View>
      </ScrollView>

      {currentStep === 1 && (
        <NextStepButton onPress={goToStep2} loading={false} />
      )}

      {currentStep === 2 && (
        <SubmitButton onPress={handleSubmit} loading={beginUpload || isVideoUploading} />
      )}

      <CategoryModal
        isVisible={showCategoryModal}
        categories={allCategories}
        loading={loadingCategories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onClose={() => {
          if (selectedCategory) {
            setShowCategoryModal(false);
          }
        }}
        isForced={false}
        formatCategoryName={formatCategoryName}
      />

      <ImagePreviewModal
        isVisible={isImageModalVisible}
        image={selectedImage}
        onClose={closeImagePreview}
        onDelete={() => {
          deleteImage(selectedImage);
          closeImagePreview();
        }}
        onSetMain={() => {
          setMainImage(selectedImage);
          closeImagePreview();
        }}
      />

      <AlertModal
        isVisible={showAlert}
        onCancel={() => setShowAlert(false)}
        onConfirm={handleBackConfirm}
      />

      <CloseModal
        isVisible={showCloseModal}
        onCancel={handleCloseCancel}
        onSave={handleCloseSave}
        onDelete={handleCloseDelete}
      />

      <NoImageAlertModal
        isVisible={showNoImageAlert}
        onCancel={() => setShowNoImageAlert(false)}
        onConfirm={handleNoImageConfirm}
      />

      <AddressModal
        isVisible={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        onConfirm={handleAddressConfirm}
        isLoading={beginUpload}
      />
    </View>
  );
};

export default NewWorker;