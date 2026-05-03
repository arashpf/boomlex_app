import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  Text,
  FlatList,
  Platform,
  PermissionsAndroid,
  SafeAreaView,
  Share,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Spinner from 'react-native-spinkit';
import Geolocation from 'react-native-geolocation-service';
import DashboardHeader from './parts/DashboardHeader';
import WorkerRealEstateCard from '../cards/WorkerRealEstateCard';
import Icon from 'react-native-vector-icons/Ionicons';

const Dashboard = ({ route, navigation }) => {
  // State variables
  const [search, setSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState(0);
  const [loading, setLoading] = useState(true);
  const [noPost, setNoPost] = useState(false);
  const [userInitialLat, setUserInitialLat] = useState(null);
  const [userInitialLong, setUserInitialLong] = useState(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [hasLocationPermission, setHasLocationPermission] = useState(false); // Add this state

  const inputRef = useRef(null);

  // Load selected items from storage
  useEffect(() => {
    const loadSelectedItems = async () => {
      try {
        const savedItems = await AsyncStorage.getItem('selectedWorkers');
        if (savedItems) {
          setSelectedItems(JSON.parse(savedItems));
          if (JSON.parse(savedItems).length > 0) {
            setSelectMode(true);
          }
        }
      } catch (error) {
        console.error('Error loading selected items:', error);
      }
    };
    loadSelectedItems();
  }, []);

  // Save selected items to storage
  useEffect(() => {
    const saveSelectedItems = async () => {
      try {
        await AsyncStorage.setItem('selectedWorkers', JSON.stringify(selectedItems));
      } catch (error) {
        console.error('Error saving selected items:', error);
      }
    };
    saveSelectedItems();
  }, [selectedItems]);

  // Load location and data
  useEffect(() => {
    const requestPermissions = async () => {
      try {
        if (Platform.OS === 'ios') {
          const status = await Geolocation.requestAuthorization('whenInUse');
          setHasLocationPermission(status === 'granted');
          return status === 'granted';
        }
        if (Platform.OS === 'android') {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          const hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;
          setHasLocationPermission(hasPermission);
          return hasPermission;
        }
        return false;
      } catch (error) {
        console.error('Permission error:', error);
        setHasLocationPermission(false);
        return false;
      }
    };

    const loadData = async () => {
      const hasPermission = await requestPermissions();
      
      if (hasPermission) {
        // Try to get location
        Geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude.toString();
            const long = position.coords.longitude.toString();
            setUserInitialLat(lat);
            setUserInitialLong(long);
            fetchData(lat, long, selectedCat);
          },
          (error) => {
            console.error('Location error:', error);
            // If location fails, fetch data without coordinates
            setHasLocationPermission(false);
            fetchData(null, null, selectedCat);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      } else {
        // No permission, fetch data without coordinates
        fetchData(null, null, selectedCat);
      }
    };

    loadData();
  }, [selectedCat]);

  const fetchData = (lat, long, catId) => {
    setLoading(true);
    AsyncStorage.getItem('id_token').then((token) => {
      const params = {
        title: 'title',
        selectedcat: catId,
        token: token,
        collect: 'all',
      };

      // Only add lat/long if we have location permission and coordinates
      if (lat && long && hasLocationPermission) {
        params.lat = lat;
        params.long = long;
      }

      axios({
        method: 'get',
        url: 'https://api.ajur.app/api/realstate-workers',
        params: params,
      })
      .then((response) => {
        const workers = response.data.workers || [];
        setAllData(workers);
        setFilteredData(workers);
        setSubcategories(response.data.subcategories || []);
        setNoPost(workers.length === 0);
      })
      .catch((error) => {
        console.error('Fetch error:', error);
      })
      .finally(() => {
        setLoading(false);
      });
    });
  };

  const requestLocationPermission = async () => {
    try {
      let granted = false;
      
      if (Platform.OS === 'ios') {
        const status = await Geolocation.requestAuthorization('whenInUse');
        granted = status === 'granted';
      } else if (Platform.OS === 'android') {
        granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        ) === PermissionsAndroid.RESULTS.GRANTED;
      }
      
      setHasLocationPermission(granted);
      
      if (granted) {
        // Get current location and refresh data
        Geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude.toString();
            const long = position.coords.longitude.toString();
            setUserInitialLat(lat);
            setUserInitialLong(long);
            fetchData(lat, long, selectedCat);
          },
          (error) => {
            console.error('Location error after permission:', error);
            Alert.alert('خطا', 'در دریافت موقعیت مکانی خطایی رخ داد');
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      } else {
        Alert.alert(
          'دسترسی موقعیت مکانی',
          'برای مشاهده فاصله دقیق ملک‌ها از موقعیت شما، نیاز به دسترسی موقعیت مکانی دارید.',
          [
            { text: 'باشه', style: 'cancel' },
            { text: 'تنظیمات', onPress: () => {
              if (Platform.OS === 'ios') {
                // For iOS
                Linking.openURL('app-settings:');
              } else {
                // For Android
                Linking.openSettings();
              }
            }}
          ]
        );
      }
    } catch (error) {
      console.error('Permission request error:', error);
    }
  };

  const handleDeleteSuccess = (deletedId) => {
    setAllData(prev => prev.filter(item => item.id !== deletedId));
    setFilteredData(prev => prev.filter(item => item.id !== deletedId));
    setSelectedItems(prev => prev.filter(id => id !== deletedId));
  };

  // Selection handlers
  const toggleSelection = (id) => {
    setSelectedItems(prev => {
      const newSelected = prev.includes(id)
        ? prev.filter(itemId => itemId !== id)
        : [...prev, id];
      
      if (newSelected.length > 0 && !selectMode) {
        setSelectMode(true);
      } else if (newSelected.length === 0 && selectMode) {
        setSelectMode(false);
      }
      
      return newSelected;
    });
  };

  const handleLongPress = (id) => {
    if (!selectMode) setSelectMode(true);
    toggleSelection(id);
  };

  const clearSelection = () => {
    setSelectedItems([]);
    setSelectMode(false);
  };

  // Footer actions
  const handleShareSelected = async () => {
    try {
      if (selectedItems.length === 0) {
        Alert.alert('خطا', 'لطفاً حداقل یک مورد را انتخاب کنید');
        return;
      }

      setLoading(true);
      
      const token = await AsyncStorage.getItem('id_token');
      
      const response = await axios.post(
        'https://api.ajur.app/api/share-selection',
        { selectedIds: selectedItems, token: token },
      );
      
      const shortUrl = response.data.short_url;
      
      await Share.share({
        message: `سلام ، لطفا به این فایل هایی که فرستادم نگاهی بندازید ${shortUrl}`,
        url: shortUrl,
        title: 'فایل های به اشتراک گذاشته شده با شما'
      });

    } catch (error) {
      console.error('Sharing error:', error);
      Alert.alert(
        'خطا', 
        error.response?.data?.message || 'در ایجاد لینک اشتراک‌گذاری خطایی رخ داد'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddToList = () => {
    navigation.navigate('AddToList', { selectedItems });
  };

  // Search and filter
  const handleInputChange = (text) => {
    setSearch(text);
    setFilteredData(text 
      ? allData.filter(item => 
          item.name?.toLowerCase().includes(text.toLowerCase()) ||
          item.cat_name?.toLowerCase().includes(text.toLowerCase())
        )
      : allData
    );
  };

  // Category selection
  const onPressCategory = (cat) => {
    setSelectedCat(cat.id);
    setLoading(true);
    if (userInitialLat && userInitialLong && hasLocationPermission) {
      fetchData(userInitialLat, userInitialLong, cat.id);
    } else {
      fetchData(null, null, cat.id);
    }
  };

  // Render location permission banner
  const renderLocationBanner = () => {
    if (hasLocationPermission || loading) return null;

    return (
      <TouchableOpacity 
        style={styles.locationBanner}
        onPress={requestLocationPermission}
      >
        <View style={styles.locationBannerContent}>
          <Icon name="location-outline" size={20} color="#fff" />
          <View style={styles.locationBannerTextContainer}>
            <Text style={styles.locationBannerTitle}>
              فعال‌سازی موقعیت مکانی
            </Text>
            <Text style={styles.locationBannerDescription}>
              برای مشاهده فاصله دقیق ملک‌ها از موقعیت شما
            </Text>
          </View>
          <Icon name="chevron-forward" size={20} color="#fff" />
        </View>
      </TouchableOpacity>
    );
  };

  // Render methods
  const renderCategories = () => (
    <>
      {!loading && (
        <TouchableOpacity
          key="all-files"
          onPress={() => onPressCategory({ id: 0 })}
          style={[
            styles.categoryBtn,
            selectedCat === 0 && styles.categoryBtnSelected,
          ]}>
          <Text style={[
            styles.categoryText,
            selectedCat === 0 && styles.categoryTextSelected,
          ]}>
            همه فایل ها
          </Text>
        </TouchableOpacity>
      )}
      {subcategories.map((cat) => (
        <TouchableOpacity
          key={cat.id}
          onPress={() => onPressCategory(cat)}
          style={[
            styles.categoryBtn,
            selectedCat === cat.id && styles.categoryBtnSelected,
          ]}>
          <Text style={[
            styles.categoryText,
            selectedCat === cat.id && styles.categoryTextSelected,
          ]}>
            {cat.name} ({cat.counts})
          </Text>
        </TouchableOpacity>
      ))}
    </>
  );

  const renderCategorySliders = () => {
    if (noPost) {
      return (
        <TouchableOpacity
          onPress={() => navigation.navigate('NewWorker')}
          style={styles.noPostContainer}>
          <ImageBackground
            source={require('../assets/img/add-image.png')}
            style={{ height: 100, width: 100, margin: 20 }} />
          <Text style={styles.noPostText}>
            آگهی فعالی برای مشاور املاک شما هنوز وجود ندارد ، اولین آگهی خود
            را ثبت کنید و همزمان با دریافت ستاره دوم به کاربران فعال در اطراف
            محدوده مشاور املاک خود پیشنهاد شوید
          </Text>
        </TouchableOpacity>
      );
    }
    return (
      <View style={{ marginTop: 60 }}>
        {renderLocationBanner()}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScrollView}>
          {renderCategories()}
        </ScrollView>
      </View>
    );
  };

  const renderGridOrSpinner = () => {
    if (loading) {
      return (
        <View style={styles.spinnerView}>
          <Spinner
            isVisible={true}
            size={30}
            type="Circle"
            color="#b92a31"
          />
        </View>
      );
    }
    return (
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={({ item }) => (
          <WorkerRealEstateCard 
            data={item}
            isSelected={selectedItems.includes(item.id)}
            selectMode={selectMode}
            onPress={() => toggleSelection(item.id)}
            onLongPress={() => handleLongPress(item.id)}
            onDeleteSuccess={handleDeleteSuccess}
            hasLocationPermission={hasLocationPermission} // Pass this prop if needed
          />
        )}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={21}
        removeClippedSubviews={true}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 10 }}
      />
    );
  };

  const renderFooter = () => {
    if (!selectMode) return null;
    
    return (
      <View style={styles.footerContainer}>
        
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={clearSelection}
        >
          <Icon name="close" size={22} color="#ff3b30" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={handleShareSelected}
        >
          <Icon name="share-social" size={22} color="#007AFF" />
           <Text style={styles.footerButtonText}> اشتراک گزاری</Text>
        </TouchableOpacity>
        
        <View style={styles.footerButton}>
          <Text style={styles.footerCountText}>{selectedItems.length} انتخاب شده</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <DashboardHeader
        isSearchFocused={isSearchFocused}
        search={search}
        onBackButtonPress={() => {
          setIsSearchFocused(false);
          setSearch('');
          setFilteredData(allData);
        }}
        onStartSearch={() => {
          setIsSearchFocused(true);
          setTimeout(() => inputRef.current?.focus(), 100);
        }}
        onInputChange={handleInputChange}
        onToggleFilter={() => alert('فیلتر های بیشتر به زودی!')}
        onCloseSearchPress={() => {
          setIsSearchFocused(false);
          setSearch('');
          setFilteredData(allData);
        }}
        inputRef={inputRef}
      />
      
      <ScrollView 
        keyboardShouldPersistTaps="handled" 
        style={styles.scrollView}
        contentContainerStyle={selectMode ? { paddingBottom: 70 } : {}}
      >
        {renderCategorySliders()}
        {renderGridOrSpinner()}
      </ScrollView>
      
      {renderFooter()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  scrollView: {
    flex: 1,
  },
  spinnerView: {
    flex: 1,
    height: 430,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBtn: {
    margin: 5,
    padding: 8,
    borderWidth: 1,
    borderColor: 'orange',
    borderRadius: 5,
    backgroundColor: 'white',
  },
  categoryBtnSelected: {
    backgroundColor: 'orange',
  },
  categoryText: {
    color: 'black',
    fontFamily: 'IRAN Sans',
  },
  categoryTextSelected: {
    color: 'white',
  },
  noPostContainer: {
    textAlign: 'center',
    marginTop: 20,
    alignItems: 'center',
    padding: 20,
    justifyContent: 'flex-end',
  },
  noPostText: {
    fontFamily: 'IRAN Sans',
    textAlign: 'center',
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 10,
    paddingHorizontal: 15,
    height: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  footerButtonText: {
    fontFamily: 'iransans',
    color: '#007AFF',
    marginLeft: 7,
    fontSize: 14,
  },
  footerCountText: {
    fontFamily: 'iransans',
    color: '#333',
    fontSize: 14,
  },
  // Location banner styles
  locationBanner: {
    backgroundColor: '#b92a31',
    marginHorizontal: 15,
    marginBottom: 10,
    borderRadius: 8,
    padding: 12,
  },
  locationBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationBannerTextContainer: {
    flex: 1,
    marginHorizontal: 10,
  },
  locationBannerTitle: {
    color: '#fff',
    fontFamily: 'iransans',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  locationBannerDescription: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'iransans',
    fontSize: 12,
  },
  categoriesScrollView: {
    height: 50,
  },
});

export default Dashboard;