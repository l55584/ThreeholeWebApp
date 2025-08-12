<template>
  <div class="container" @click="goDetail">
      <img class="setIcon" :src="setData.setIcon" />
    
    <div class="content">
      <div class="rating-header">
        <span class="rating-title">{{ this.setData.title }}</span>
      </div>
      <div class="intro">
        {{ this.setData.intro }}
      </div>
    </div>
    <div class="right-container">
        <img class="preimage" :src="item.ratingIcon" v-for="(item,index) in setData.ratingItemList.slice(0,20)" :key="item.id">
    </div>
  </div>
</template>

<script>


export default {
  props: {
    setData:{
      type:Object,
      default() {
        return{
          setName:'Empty',
          title:'empty set',
          intro: 'no intro for this item',
          id:0,
          ratingItemList:[]
        };
      }
    }
  },
  data() {
    return {

    };
  },
  mounted()
  {
      
  },
  methods: {
    goDetail(){
        this.$router.push({
          name: "ratingset",
          params:{
              uni_ratingset_id: this.setData.id,
              ratingSetData: this.setData
          }
        })
    }
  }
};
</script>

<style scoped>
.container{
  display:flex;
  align-items: center;
  width: 100%;
  border-bottom: 0.1rem solid var(--border-grey);
  border-top: 0.1rem solid var(--border-grey);
  padding:0px;
}
.setIcon{
  flex-shrink: 0;
  width:15%;
}

.content{
  flex:1;
  flex-direction: column;
  padding:0px;
  max-width: 26%;
}

/* 评分条目容器 */
.rating-value {
  display: flex;
  justify-content: flex-end;
  border: none;
  padding: 0px;
  max-width: 100%;
  font-size: 40px;
  color: #fdc55b; /* 橙色 */
}

/* 评分标题 */
.rating-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0px;
}

.rating-title {
  font-size: 22px;
  color: #fff;
}

/* 评分星星 */
.rating-stars {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0px;
  margin-top:0px;
  margin-right:5%;
}

.star {
  font-size: 35px;
  color: #555; /* 默认暗灰色 */
  cursor: pointer;
  transition: color 0.2s;
}

.star:hover,
.star.active {
  color: #fdc55b; /* 选中或悬停时为橙色 */
}

/* 评分人数 */
.rating-footer {
  text-align: center;
}

.rating-count {
  font-size: 14px;
  color: #fdc55b; /* 橙色 */
}

.intro{
  font-size: 14px;
  color: #5e37ea; /* 橙色 */
}

.right-container{
  position: absolute;
  left: 40%;
  top:10%;
  height: 80%;
  width:58%;
  border-bottom: 0.1rem solid var(--border-grey);
  border-top: 0.1rem solid var(--border-grey);
  border-left: 0.1rem solid var(--border-grey);
  border-right: 0.1rem solid var(--border-grey);
}
.preimage{
  border: 0.1rem solid var(--border-grey);
  margin: 5px;
  opacity: 80%;
  width:30px;
  height:30px;
}
</style>
