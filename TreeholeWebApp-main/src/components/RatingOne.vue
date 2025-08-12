<template>
  <div class="container" >
    <img class="image" :src="ratingData.ratingIcon" @click="goDetail"></img>
    <div class="content">
      <div class="rating-header">
        <span class="rating-title" @click="goDetail">{{ this.ratingData.data.title }}</span>
      </div>
      <div class="hotComment">
        “{{ this.ratingData.data.hotComment }}”
      </div>
    </div>
    <div class="content">
      <div class="rating-stars">
          <span
            v-for="star in maxRating"
            :key="star"
            class="star"
            :class="{ active: star <= currentRating }"
            @click="rate(star)"
            @mouseover="hoverRating = star"
            @mouseleave="hoverRating = null"
          >
            &#9733;
          </span>
        </div>
      <div class="rating-footer">
          <span class="rating-count">({{ ratingCount }})</span>
      </div>
    </div>
  </div>
</template>

<script>
import { Image } from 'element-ui';

export default {
  name: 'RatingItem',
  props: {
    title: {
      type: String,
      default: '评分',
    },
    initialRating: {
      type: Number,
      default: 4.5,
    },
    ratingCount: {
      type: Number,
      default: 1234,
    },
    maxRating: {
      type: Number,
      default: 5,
    },
    ratingData:{
      type:Object
    }
  },
  data() {
    return {
      currentRating: this.initialRating,
      hoverRating: null,
    };
  },
  methods: {
    rate(star) {
      this.currentRating = star;
      this.$emit('rate', star); // 向父组件传递评分值
    },
    goDetail(){
        console.log(this.ratingData.data.id)
        this.$router.push({
          name: "rating",
          params:{
              uni_rating_id: this.ratingData.data.id,
              rating_content: this.ratingData
          }
        })
    }
  },
  computed: {
    displayedRating() {
      return this.hoverRating || this.currentRating;
    },
  },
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

.image{
  flex-shrink: 0;
  width:7%;
  padding:25px;
}

.content{
  flex:1;
  flex-direction: column;
  padding:0px;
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

.hotComment{
  font-size: 14px;
  color: #fdc55b; /* 橙色 */
}
</style>
