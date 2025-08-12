<template>
  <div>
    <div>
        <Navbar :title="$t('MiddleRatingDetail.ratingset') +'  :  ' + ratingSetData.title" />
    </div>
      <p class="notice" >>>>{{ this.$t('MiddleRatingDetail.NoticeOfDetailEntrance') }}</p>
      <RatingOne class="rating-one" :ratingData="item" v-for="(item, index) in ratingSetData.ratingItemList" :key="item.data.id" />
    </div>
</template>
<script>
import Navbar from './Navbar.vue'
import RatingOne from './RatingOne.vue'
export default
{
    mounted(){
      //  console.log(this.$route.fullPath)
        this.ratingSetData=this.$route.params.ratingSetData
      //  console.log('aaaaaaa')
      //  console.log(this.ratingSetData)
    },
    components:{Navbar, RatingOne},
    data(){
        return{
            ratingSetData:{}
        };
    },
    methods:{
    }
}
</script>
<style>
.rating-one {
  position: relative;
  width: 100%; 
  height: auto;
  margin-top: 10px; 
}
.notice {
  border-bottom: 0.1rem solid var(--border-grey);
  border-top: 0.1rem solid var(--border-grey);
  color:azure;
  font-style: italic;
  padding:2x;
}
</style>