import React, {useState, useEffect} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  StatusBar,
  FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Spinner from 'react-native-spinkit';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import WorkerCard from '../cards/WorkerCard';

const Liked = (props) => {
  const navigation = useNavigation();
  
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState([]);
  const [isLoaded, setIsLoaded] = useState(true);
  const [noPost, setNoPost] = useState(false);

  const searchOnFiles = () => {
    navigation.navigate('جستجو');
  };

  useFocusEffect(
    useCallback(() => {
      setData([]);
      setIsLoaded(true);

      AsyncStorage.getItem('favorited').then((existingProducts) => {
        let newProduct = JSON.parse(existingProducts) || [];
        
        axios({
          method: 'get',
          url: 'https://api.ajur.app/api/history-workers',
          params: { workers_holder: newProduct },
        })
        .then(function (response) {
          setData(response.data);
          setIsLoaded(false); 
          setNoPost(response.data.length === 0);
        })
        .catch(function (error) {
          console.error('Error fetching data:', error);
          setIsLoaded(false);
          setNoPost(true);
        });
      });

      return () => {};
    }, [])
  );

  const renderItem = ({ item }) => (
    <WorkerCard data={item} />
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Image
        style={styles.emptyImage}
        source={require('../assets/half-heart.png')}
      />
      <Text style={styles.emptyTitle}>شما هنوز ملکی را نپسندیده اید</Text>
      <Text style={styles.emptyText}>
        با استفاده از آیکون قلب در فایل ها میتوانید آنها را به این
        صفحه اضافه کنید ، تا از آخرین تغییرات قیمت ، تغییر وضعیت و
        فایل های مشابه آگاه شوید
      </Text>
      <TouchableOpacity 
        style={styles.searchButton}
        onPress={searchOnFiles}
      >
        <Text style={styles.buttonText}>جستجو در فایل ها</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoaded) {
    return (
      <View style={styles.spinnerView}>
        <Spinner isVisible={true} size={30} type='Circle' color='#b92a31'/>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#b92a31" />
      
      {noPost ? (
        renderEmptyComponent()
      ) : (
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
  list: {
    margin: 15
  },
  spinnerView: {
    flex: 1,
    height: 430,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    marginTop: 20
  },
  emptyImage: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  emptyTitle: {
    fontFamily: 'yekan',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333'
  },
  emptyText: {
    fontFamily: 'iransans',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 24,
    color: '#666',
    marginBottom: 20
  },
  searchButton: {
    backgroundColor: '#b92a31',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 5,
    marginTop: 20
  },
  buttonText: {
    color: 'white',
    fontFamily: 'iransans',
    fontSize: 16
  }
});

export default Liked;