import React, {useState, useEffect} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Spinner from 'react-native-spinkit';
import Grid from 'react-native-grid-component';
import Geolocation from 'react-native-geolocation-service';
import WorkerCard from '../../cards/WorkerCard';
import RealEstateCard from '../../cards/RealEstateCard';
import FooterContact from '../../parts/FooterContact';
import CustomHeader from '../../parts/CustomHeader';
import AgentErrorModal from '../parts/AgentErrorModal';

const Single = ({route, navigation}) => {
  const {id} = route.params;
  const [refreshing, set_refreshing] = useState(false);
  const [data, set_data] = useState([]);
  const [workers, set_workers] = useState([]);
  const [realstate, set_realstate] = useState([]);
  const [subcategories, set_subcategories] = useState([]);
  const [selectedcat, set_selectedcat] = useState('all');
  const [isLoaded, set_isLoaded] = useState(true);
  const [nopost, set_nopost] = useState(false);
  const [offset, set_offset] = useState(0);
  const [userInitialLat, set_userInitialLat] = useState(null);
  const [userInitialLong, set_userInitialLong] = useState(null);
  const [loading, set_loading] = useState(true);

  const [errorModalVisible, setErrorModalVisible] = useState(false);

  const loadData = () => {
     console.log('log from Single real estate component useEffect');
    async function requestPermissions() {
      if (Platform.OS === 'ios') {
        Geolocation.requestAuthorization();
        Geolocation.setRNConfiguration({
          skipPermissionRequests: false,
          authorizationLevel: 'whenInUse',
        });
      }

      if (Platform.OS === 'android') {
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
      }
    }

    // end of getting access to PermissionsAndroid

    Geolocation.getCurrentPosition(
      position => {
        var userInitialLat = JSON.stringify(position.coords.latitude);
        var userInitialLong = JSON.stringify(position.coords.longitude);

        var selectedcat = selectedcat;

        set_userInitialLat(userInitialLat);

        set_userInitialLong(userInitialLong);

        axios({
          method: 'get',
          url: 'https://api.ajur.app/api/realstate-front-workers',
          params: {
            title: 'title',
            lat: userInitialLat,
            long: userInitialLong,
            selectedcat: selectedcat,
            realstate_id: id,
            collect: 'all',
          },
        }).then(function (response) {
          console.log(response.data);

          const sortedWorkers = response.data.workers.sort((a, b) => {
    return new Date(b.created_at) - new Date(a.created_at); // or replace 'created_at' with the correct date field
  });
          set_data(sortedWorkers);
          set_workers(response.data.workers);
          set_realstate(response.data.realstate);
          set_subcategories(response.data.subcategories);
          set_isLoaded(false);
          set_loading(false);

          if (response.data.workers.length > 0) {
            set_nopost(false);
          } else {
            set_nopost(true);
          }
        });
      },
      error => alert(JSON.stringify(error)),
      {enableHighAccuracy: false, timeout: 20000, maximumAge: 10000},
    );
  }

  useEffect(() => {
   loadData()
  }, []);

  const renderRealstateHeader = () => {
    return (
      <View key={realstate.id} animation="fadeInDown" >
        <RealEstateCard realstate={realstate} />
        <View style={styles.scrollViewDescriptionWrapper}>
          <Text style={styles.scrollViewAddDescription}>
            {realstate.description}{' '}
          </Text>
        </View>
      </View>
    );
  };

  const renderItem = (data, i) => <WorkerCard data={data} />;

  const renderAllButton = () => {
    return(
      <TouchableOpacity  onPress={() => onPressingSingleCat({cat:'all'})}>
        <Text
          style={{
            margin: 10,
            padding: 10,
            borderColor: '#888',
            borderWidth: 1,
            borderColor: 'orange',
            borderRadius: 5,
            backgroundColor: workers.length == data.length ? 'orange' : 'white',
          }}>
           ({workers.length}) {'همه'}
        </Text>
      </TouchableOpacity>
    )
  }

  const renderCategories = () => {
    return subcategories.map(cat => (
      <TouchableOpacity key={cat.id} onPress={() => onPressingSingleCat({cat})}>
        <Text
          style={{
            margin: 10,
            padding: 10,
            borderColor: '#888',
            borderWidth: 1,
            borderColor: 'orange',
            borderRadius: 5,
            backgroundColor: selectedcat == cat.id ? 'orange' : 'white',
          }}>
          {cat.name} ({cat.counts})
        </Text>
      </TouchableOpacity>
    ));
  };

  useEffect(() => {
   
   
    
    set_isLoaded(true);

    

    // const old_workers = [...all_workers];
    const filtering_the_workers = workers.filter((worker) => {
      if (selectedcat === "all") return worker;

      if (selectedcat) {
        
        if (worker.category_id != selectedcat) return false;
      }


      
      return worker;
    });

    set_isLoaded(false);

    set_data(filtering_the_workers);
  }, [selectedcat]);

  const onPressingSingleCat = ({cat}) => {
    set_selectedcat(cat.id);
    set_data([]);
    return ;

    set_isLoaded(true);

    Geolocation.getCurrentPosition(
      position => {
        var userInitialLat = JSON.stringify(position.coords.latitude);
        var userInitialLong = JSON.stringify(position.coords.longitude);

        set_userInitialLat(userInitialLat);

        set_userInitialLong(userInitialLong);

        axios({
          method: 'get',
          url: 'https://api.ajur.app/api/realstate-front-workers',
          params: {
            title: 'title',
            lat: userInitialLat,
            long: userInitialLong,
            selectedcat: selectedcat,
            realstate_id: realstate.id,
            collect: 'all',
          },
        }).then(function (response) {
          set_data(response.data.workers);

          set_subcategories(response.data.subcategories);
          set_isLoaded(false);
        });
      },
      error => alert(JSON.stringify(error)),
      {enableHighAccuracy: false, timeout: 20000, maximumAge: 10000},
    );
  };

  const renderCategorySliders = () => {
    if (nopost == false) {
      return (
        <View style={{height: 70}}>
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={true}
            pagingEnabled={false}>
              {renderAllButton()}
            {renderCategories()}
            
          </ScrollView>
        </View>
      );
    } else {
      return (
        <View
          style={{
            textAlign: 'center',
            marginTop: 20,
            alignItems: 'center',
            padding: 20,
            justifyContent: 'flex-end',
          }}>
          <ImageBackground
            source={require('../assets/images/low-poly-1.png')}
            style={{height: 200, width: 200}}></ImageBackground>
          <Text style={{fontFamily: 'IRAN Sans', textAlign: 'center'}}>
            آگهی آنلاینی برای این مشاور املاک وجود ندارد ، لطفا با شماره های
            موجود تماس بگیرید
          </Text>
        </View>
      );
    }
  };
  const onScroll = () => {

  }

  const renderGrid = () => {
    if(isLoaded == false){
      return (
        <View>
          <Grid
            onScroll={event => onScroll(event)}
            style={styles.list}
            renderItem={renderItem}
            data={data}
            itemsPerRow={1}
            itemHasChanged={(d1, d2) => d1 !== d2}
          />
      </View>
      )
    }else{
      return (
    <View style={styles.spinnerView} >
      <Spinner style={styles.spinner}    isVisible={true} size={50} type='Circle' color='orange'/>
    </View>
  )
    }

  };
  return (

    loading ? 
    
        // <Spinner style={styles.spinner}   size="large" />
        <View style={styles.spinnerView}>
          <Spinner
            style={styles.spinner}
            isVisible={true}
            size={30}
            type="Circle"
            color="#A91b13"
          />
        </View>
      :

    <View>
    <ScrollView>
      <CustomHeader title={realstate.name+ ' ' +realstate.family} />
      {renderRealstateHeader()}
      {renderCategorySliders()}
      {renderGrid()}

<AgentErrorModal
              visible={errorModalVisible}
              onGoBack={() => navigation.goBack()}
              onRefresh={() => {
                setErrorModalVisible(false);
                loadData();
              }}
            />
    </ScrollView>
    <View style={styles.FooterWrapper}>

      <FooterContact  realstate={realstate} />

    </View>
  </View>

  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  item: {
    flex: 1,
    height: 135,
    paddingBottom: 3,
    marginLeft: 1,
    marginRight: 1,
    marginTop: 12,

    backgroundColor: '#fff',
    flexDirection: 'row',
    borderBottomColor: '#f2f2f2',
    borderStyle: 'solid',
    borderBottomWidth: 1,
  },
  list: {
    flex: 1,
    marginBottom:100
  },

  spinnerView: {
    flex: 1,
    height: 430,
    justifyContent: 'center',
    alignItems: 'center',
  },

  spinner: {},

  ads: {
    backgroundColor: '#444',
    height: Dimensions.get('window').height / 4,
    width: Dimensions.get('window').width,
  },

  adsImage: {
    height: Dimensions.get('window').height / 5,
    width: Dimensions.get('window').width,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },

  realstateheader: {
    backgroundColor: 'rgba(0, 0, 0, 0)',
    height: Dimensions.get('window').height / 15,
  },

  realstateIcon: {
    marginTop: 20,
    borderWidth: 2,
    borderColor: 'gray',
  },

  scrollViewTitleWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 10,
  },

  scrollViewDescriptionWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 10,
    backgroundColor: '#444',
  },

  realstateDistanceButton: {
    padding: 5,
    borderRadius: 5,
    color: '#f9f9f9',
    fontSize: 14,
  },

  scrollViewAddTitle: {
    color: '#f4f4f4',
    fontFamily: 'IRAN Sans',
    padding: 5,
  },

  scrollViewAddDescription: {
    color: '#f4f4f4',
    fontFamily: 'IRAN Sans',
    padding: 5,
  },

  FooterWrapper: {
    position:'absolute',

    bottom: 0,
    width:Dimensions.get('window').width
  }
});

export default Single;
