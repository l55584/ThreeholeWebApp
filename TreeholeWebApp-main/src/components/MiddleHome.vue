<template>
  <div style="width: 100%;max-width: 100%;">
    <Navbar :title="title" :show_back="false" :sticky="false" />
    <div class="topic-bar">
      <div class="topic-tab">
        <button :class="(current_topic_index == index) ? 'topic-button active' : 'topic-button'"
          @click="switchTopic(index)" v-for="(topic, index) in topic_list" :key="index">{{ topic.topic_show }}</button>
      </div>
    </div>
    <Refresh :on-refresh="onRefresh">

      <div class="banner-outer" v-if="show_banner && banner_list.length > 0">
        <Swiper :showIndicator="false" interval="3500" class="banner-container">
          <Slide v-for="(banner, index) in banner_list" :key="index">
            <img :src="banner.banner_image" class="banner-image" @click="onTapBanner(banner)">
          </Slide>
        </Swiper>
      </div>
      <div v-if="!rating_is">
       <One :type="item.type" :data="item.data" v-for="(item, index) in one_list" :key="index"  /> 
       <LoadMore :is_last="is_last" v-show="is_loading_more || is_last" />
      </div>
      <div v-if="rating_is" style="width: 100%;max-width: 100%;">
        <div class="topic-tab">
          <button :class="(current_rating_topic_index == index) ? 'topic-button-rating active' : 'topic-button-rating'"
           @click="switchRatingTopic(index)" v-for="(topic, index) in rating_topic_list" :key="index">{{ topic.topic_show }}</button>
        </div>
         <RatingSet class="rating-one" v-for="(item,index) in ratingSet_list" :key="index" :setData="item"/>
        <LoadMore :is_last="is_last" v-show="is_loading_more || is_last" />
      </div>
    </Refresh>
  </div>
</template>
    
<script>
import request from '../utils/request.js'
import { localizeTopic } from '../utils/localize';

import One from './One.vue'
import LoadMore from './LoadMore.vue'
import Navbar from './Navbar.vue'
import { Swiper, Slide } from 'vue-swiper-component';
import RatingOne from './RatingOne.vue'
import RatingSet from './RatingSet.vue';

export default {
  name: 'UniMiddleHome',
  components: { One, LoadMore, Navbar, Swiper, Slide, RatingOne,RatingSet },
  created() {
    this.$loading.show()
    this.getTopic()
    this.getBanner()
    this.getPostPre()
  },
  activated() {
    window.addEventListener('scroll', this.handleScroll)
    window.addEventListener('resize', this.handleScreenWidthChange)
    this.handleScreenWidthChange()
    if (this.$route.query.method == 'refresh') {
      this.$loading.show()
      window.scrollTo(0, 0)
      this.page = 0
      this.is_loading_more = true
      this.current_topic_index = 2
      this.getPostPre()
      this.$router.replace('/home')
    }
    const user_school_label = localStorage.getItem('user_school_label')
    if (user_school_label == "HKU") {
      this.title = this.$t('AppName.HKU');
      document.title = this.$t('MiddleHome.title') + " / " + this.$t('AppNameTitle.HKU')
    }
    if (user_school_label == "CUHK") {
      this.title = this.$t('AppName.CUHK');
      document.title = this.$t('MiddleHome.title') + " / " + this.$t('AppNameTitle.CUHK')
    }
    if (user_school_label == "UST") {
      this.title = this.$t('AppName.UST');
      document.title = this.$t('MiddleHome.title') + " / " + this.$t('AppNameTitle.UST')
    }
  },
  deactivated() {
    window.removeEventListener('scroll', this.handleScroll)
    window.removeEventListener('resize', this.handleScreenWidthChange)
  },
  data() {
    return {
      title: '',
      current_topic_index: 2,
      current_rating_topic_index: 0,
      page: 0,
      topic_list: [
        {
          "topic": "👀",
          "topic_show": "👀"
        },
        {
          "topic": "🔥",
          "topic_show": "🔥"
        },
        {
          "topic": this.$t('MiddleHome.topic_all'),
          "topic_show": this.$t('MiddleHome.topic_all')
        },
        {
          "topic": localStorage.getItem('user_school_label'),
          "topic_show": localStorage.getItem('user_school_label')
        },
        {
          "topic": this.$t('MiddleHome.topic_rating'),
          "topic_show": this.$t('MiddleHome.topic_rating')
        },
      ],
      rating_topic_list:[
        {
            "topic": "campus",
            "topic_show": this.$t('RatingTopic.campus')
        },
        {
            "topic": "academic",
            "topic_show": this.$t('RatingTopic.academic')
        },
        {
            "topic": "career",
            "topic_show": this.$t('RatingTopic.career')
        },
        {
            "topic": "food",
            "topic_show": this.$t('RatingTopic.food')
        },

        {
            "topic": "travel",
            "topic_show": this.$t('RatingTopic.travel')
        },
        {
            "topic": "etc",
            "topic_show": this.$t('RatingTopic.etc')
        }
    ],
      banner_list: [],
      show_banner: false,
      one_list: [],
      is_last: false,
      is_loading_more: false,
      finishRefresh: null,
      rating_is:false,
      rating_one_list:[]
    };
  },
  methods: {
    getTopic() {
      request("/info/gettopic")
        .then((res) => {
          if (!res) return
          this.topic_list = this.topic_list.concat(res.topic_list.map(topic => {
            return { topic: topic, topic_show: localizeTopic(topic) };
          }))
        })
    },
    getBanner() {
      request("/info/banner")
        .then((res) => {
          if (!res) return
          this.banner_list = res.banner_list
        })
    },
    switchTopic(index) {
      window.scrollTo(0, 0);
      this.page = 0
      this.current_topic_index = index
        this.$loading.show()
        this.rating_is=false;
        this.getPostPre()
    },
    switchRatingTopic(index) {
      window.scrollTo(0, 0);
      this.page = 0
      this.current_rating_topic_index = index
      this.$loading.show()
      this.getRating()
    },
    getPostPre() {
      if (this.current_topic_index == 0) {
        this.getPostByLatest()
      } else if (this.current_topic_index == 1) {
        this.getPostByHot()
      } else if (this.current_topic_index == 2) {
        this.getPostByAll()
      } else if (this.current_topic_index == 3) {
        this.getPostByLocal()
      } else if (this.current_topic_index == 4) {
        this.getRating()
      } 
      else {
        this.getPostByTopic()
      }
    },
    getPostByAll() {
      request("/post/list/all", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'post') {
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
    },
    getPostByLocal() {
      request("/post/list/local", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'post') {
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
    },
    getPostByTopic() {
      request("/post/list/topic", {
        post_topic: this.topic_list[this.current_topic_index].topic,
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'post') {
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
    },
    getPostByLatest() {
      request("/post/list/latest", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'post') {
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
    },
    getPostByHot() {
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'post') {
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
    },
    getRatingbyCampus()
    {
      /*
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'rating') {//type标成rating
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
          */
        //调试
        this.rating_is=true;
        this.$loading.hide()
        if (this.finishRefresh) this.finishRefresh()
        this.is_loading_more = false
        this.is_last = false
        this.ratingSet_list=[
          {
          setIcon:require('../assets/logo-512.png'),
          setName:'School',
          title:'School',
          intro: 'this is a rating set of three schools',
          id:1,
          ratingItemList:[
            {
              ratingIcon: require('../assets/logo-HKU.png'),
              data:{
                title: "HKU",
                rating: 3.5,
                id:1,
                hotComment:"comment"
              },
              topic:"campus"
            },
            {
              ratingIcon: require('../assets/logo-CUHK.png'),
              data:{
              title: "CUNK",
              rating:4.0,
              id:2,
              hotComment:"comment"
              },
              topic:"campus"
            },
            {
              ratingIcon: require('../assets/logo-UST.png'),
              data:{
              title:"HKUST",
              rating:5.0,
              id:3,
              hotComment:"comment"
              },
              topic:"campus"
            }
        ]
        }
        ]
       // console.log(this.rating_one_list[0].data)
        //本地化topic，给rating_one_list写上数据
    },
    getRatingbyAcademic()
    {
      /*
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'rating') {//type标成rating
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
          */
        //调试
        this.rating_is=true;
        this.$loading.hide()
        if (this.finishRefresh) this.finishRefresh()
        this.is_loading_more = false
        this.is_last = false
        this.ratingSet_list=[]
    },
    getRatingbyCareer()
    {
      /*
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'rating') {//type标成rating
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
          */
        //调试
        this.rating_is=true;
        this.$loading.hide()
        if (this.finishRefresh) this.finishRefresh()
        this.is_loading_more = false
        this.is_last = false
        this.ratingSet_list=[]
    },
    getRatingbyFood()
    {
      /*
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'rating') {//type标成rating
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
          */
        //调试
        this.rating_is=true;
        this.$loading.hide()
        if (this.finishRefresh) this.finishRefresh()
        this.is_loading_more = false
        this.is_last = false
        this.ratingSet_list=[]
    },
    getRatingbyTravel()
    {
      /*
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'rating') {//type标成rating
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
          */
        //调试
        this.rating_is=true;
        this.$loading.hide()
        if (this.finishRefresh) this.finishRefresh()
        this.is_loading_more = false
        this.is_last = false
        this.ratingSet_list=[]
    },
    getRatingbyEtc()
    {
      /*
      request("/post/list/hot", {
        page: this.page
      })
        .then((res) => {
          this.$loading.hide()
          if (this.finishRefresh) this.finishRefresh()
          if (!res) return
          this.is_loading_more = false
          this.is_last = res.is_last
          res.one_list.forEach((one_item) => {
            if (one_item.type == 'rating') {//type标成rating
              one_item.data.post_topic = localizeTopic(one_item.data.post_topic)
            }
          })
          if (this.page == 0) {
            this.one_list = res.one_list
          } else {
            this.one_list = this.one_list.concat(res.one_list)
          }
        })
          */
        //调试
        this.rating_is=true;
        this.$loading.hide()
        if (this.finishRefresh) this.finishRefresh()
        this.is_loading_more = false
        this.is_last = false
        this.ratingSet_list=[]
    },
    getRating() {
      if(this.current_rating_topic_index===0)
        this.getRatingbyCampus();
      if(this.current_rating_topic_index === 1)
        this.getRatingbyAcademic();
      if(this.current_rating_topic_index === 2)
        this.getRatingbyCareer();
      if(this.current_rating_topic_index === 3)
        this.getRatingbyFood();
      if(this.current_rating_topic_index === 4)
        this.getRatingbyTravel();
      if(this.current_rating_topic_index === 5)
        this.getRatingbyEtc();
    },
    onRefresh(finishRefresh) {
      this.finishRefresh = finishRefresh
      this.page = 0
      this.is_loading_more = true
      this.getPostPre()
    },
    loadMore() {
      if (this.is_loading_more) return;
      if (this.is_last) return;
      this.is_loading_more = true
      this.page = this.page + 1
      this.getPostPre()
    },
    handleScroll() {
      const scrollHeight = document.documentElement.scrollHeight
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
      const clientHeight = document.documentElement.clientHeight
      if (scrollTop + clientHeight >= scrollHeight - 1400) {
        this.loadMore()
      }
    },
    handleScreenWidthChange() {
      if (window.innerWidth <= 700) {
        this.show_banner = true
      } else {
        this.show_banner = false
      }
    },
    onTapBanner(banner) {
      switch (banner.banner_type) {
        case 'article':
          window.open(banner.article_link)
          break;
        case 'post':
          this.$router.push("/post/" + banner.uni_post_id)
          break;
        case 'inner':
          notice({
            content: this.$t('Banner.inner')
          })
          break;
        case 'miniapp':
          notice({
            content: this.$t('Banner.miniapp')
          })
          break;
        case 'none':
        default:
          break;
      }
    },

  }
}
</script>

<style scoped>
.topic-bar {
  position: sticky;
  top: 0;
  z-index: 99;
  background-color: var(--bg);
  /* backdrop-filter: blur(20rem);
  -webkit-backdrop-filter: blur(20rem); */
  border-bottom: 0.1rem solid var(--border-grey);
}

.topic-tab {
  display: flex;
  justify-content: space-between;
  align-items: center;
  overflow-x: auto;
  background-color: var(--bg);
  margin-bottom: 0.1rem;
}

.topic-tab::-webkit-scrollbar {
  display: none;
}

.topic-button {
  background-color: inherit;
  float: left;
  border: none;
  outline: none;
  cursor: pointer;
  padding: 16px 0;
  transition: 0.3s;
  font-size: 1rem;
  color: var(--text);
  border-radius: 10px;
  flex: 1;
  position: relative;
  min-width: 45px;
}

.topic-button-rating {
  background-color: inherit;
  float: left;
  border: none;
  outline: none;
  cursor: pointer;
  padding-top:8px;
  padding-bottom: 4px;
  transition: 0.3s;
  font-size: 1rem;
  color: var(--text);
  border-radius: 10px;
  flex: 1;
  position: relative;
  min-width: 45px;
}

.topic-button:hover {
  background-color: var(--hover-grey);
  position: relative;
}

.topic-button.active {
  color: var(--text);
  font-weight: 600;
}

.topic-button-rating.active {
  color: var(--text);
  font-weight: 600;
}

.topic-button-rating.active:hover {
  background-color: var(--hover-grey);
}

.topic-button-rating.active::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 35%;
  right: 35%;
  height: 0.3rem;
  width: 30%;
  background: var(--main);
  border-radius: 0.3rem;
}
.topic-button.active:hover {
  background-color: var(--hover-grey);
}

.topic-button.active::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 35%;
  right: 35%;
  height: 0.3rem;
  width: 30%;
  background: var(--main);
  border-radius: 0.3rem;
}

.banner-outer {
  border-bottom: 0.1rem solid var(--border-grey);
}

.banner-container {
  margin: 0 15px;
  padding: 15px 0;
  width: calc(100% - 30px);
  border-radius: 16px;
}

.banner-image {
  width: 100%;
  height: auto;
  border-radius: 16px;
  cursor: pointer;
}

.rating-one {
  position: relative;
  width: 100%; /* 或者根据需要设置固定宽度 */
  height: auto; /* 根据内容自适应 */
  margin-top: 10px; /* 确保和其他组件有间隔 */
}


@media (hover: none) {
  .topic-button:hover {
    background-color: inherit;
  }

  .topic-button.active:hover {
    background-color: inherit;
  }

}


@media only screen and (max-width: 700px) and (-webkit-device-pixel-ratio: 2),
       only screen and (max-width: 700px) and (-webkit-device-pixel-ratio: 3) {
  .topic-bar {
    position: static;
  }
}
</style>