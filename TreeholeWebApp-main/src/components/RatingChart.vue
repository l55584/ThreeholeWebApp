<template>
    <div class="ChartMain">
      <!-- Rating Summary -->
        <div class="global_rating score7">
          <div class="rateEmo"></div>
          <div class="global_score">
            <span class="number" property="v:average">{{ averageRating }}</span>
            <span property="v:best" content="10.0"></span>
            <span class="description">{{ ratingDescription }}</span>
            <div>
              <small class="grey">TripleUni Ranked:</small>
              <small class="alarm">#1276</small>
            </div>
          </div>
        </div>

      <div class="clear"></div>
  
      <!-- User Rating Section -->
      <p class="grey" style="margin:0%" >{{ $t('MiddleRatingDetail.YourRating') }}:</p>
      <span class="alarm" id="rate-tip">{{ userRatingTip }}</span>
      <form method="post" name="rate-now" action="/subject/9781/rate.chii?gh=7dd7d8ab" @submit.prevent="submitRating">
        <span class="star-rating-control">
          <!-- Cancel Rating Button -->
          <div class="rating-cancel">
            <a title="Cancel Rating" @click="cancelRating">−</a>
          </div>
          <!-- Star Rating -->
          <div
            v-for="star in 10"
            :key="star"
            class="star-rating star rate star-rating-applied star-rating-live"
            :class="{ 'rated': userRating >= star }"
            @click="setRating(star)"
          >
            <a :title="getStarTitle(star)">{{ userRating >= star ? '★' : '☆' }}</a>
          </div>
        </span>
        <!-- Hidden Inputs for Form Submission -->
        <input
          v-for="star in 10"
          :key="'input-' + star"
          style="display: none;"
          :id="'rate-' + star"
          name="rate"
          type="radio"
          class="star rate star-rating-applied"
          :value="star"
          :checked="userRating === star"
          :title="getStarTitle(star)"
        >
      </form>
      <br clear="all">
  
      <!-- Histogram Section -->
      <div id="ChartWarpper" class="chartWrapper">
        <div class="chart_desc">
          <small class="grey"><span property="v:votes">{{ totalVotes }}</span> votes</small>
        </div>
        <ul class="horizontalChart">
          <li
            v-for="(vote, index) in histogramData"
            :key="index"
            @mouseover="showTooltip(index)"
            @mouseleave="hideTooltip"

            >
            <a href="javascript:void(0)" :title="tooltipText[index]" class="textTip">
                <span class="count" :style="{ height: vote.percentage + '%' }">
                </span>
            </a>
            </li>
        </ul>
        <ul class="horizontalText">
            <li  v-for="n in scorelist" :key="n" ><span class='count-text'>{{n}}</span></li>
        </ul>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'RatingComponent',
    props:{
      ratestat:{//顺序写，[0]--->0.5分，[1]---->1分
        type:Array,
        default:[],
        required:false
      },
      category:{
        type:String,
        style:'standard',
        required:false
      }
    },
    created(){
      this.updateData()
    },
    data() {
      return {
        averageRating: 7.3,
        ratingDescription: '推荐',
        userRating: 0,
        userRatingTip: '',
        totalVotes: 0,
        scorelist: [0.5,1,1.5,2,2.5,3,3.5,4,4.5,5],
        histogramData: [
          { count: 380, percentage: 12.08 }, // 1
          { count: 701, percentage: 22.28 }, // 2
          { count: 2878, percentage: 91.48 }, // 3
          { count: 2932, percentage: 93.19 }, // 4
          { count: 1237, percentage: 39.32 }, // 5
          { count: 362, percentage: 11.51 }, // 6
          { count: 83, percentage: 2.64 }, // 7
          { count: 33, percentage: 1.05 }, // 8
          { count: 7, percentage: 0.22 }, // 9
          { count: 11, percentage: 0.35 }, // 10
        ],
        tooltipText: new Array(21).fill(''),
      };
    },
    methods: {
      updateData(){
        for (let i=0;i<=9;++i) this.totalVotes+=this.histogramData[i].count;
        if(!this.totalVotes) return;
        for (let i=0;i<=9;++i) this.histogramData[i].percentage=(100*this.histogramData[i].count/this.totalVotes).toFixed(2)
      },
      getStarTitle(star) {
        const titles = {
          1: this.$t('RatingScoreTrans.1'),
          2: this.$t('RatingScoreTrans.2'),
          3: this.$t('RatingScoreTrans.3'),
          4: this.$t('RatingScoreTrans.4'),
          5: this.$t('RatingScoreTrans.5'),
          6: this.$t('RatingScoreTrans.6'),
          7: this.$t('RatingScoreTrans.7'),
          8: this.$t('RatingScoreTrans.8'),
          9: this.$t('RatingScoreTrans.9'),
          10: this.$t('RatingScoreTrans.10'),
        };
        return titles[star];
      },
      setRating(star) {
        this.userRating = star;
        this.userRatingTip = this.getStarTitle(star);
      },
      cancelRating() {
        this.userRating = 0;
        this.userRatingTip = '';
      },
      submitRating() {
        // Form submission logic (e.g., API call) can be added here
        console.log('Submitting rating:', this.userRating);
      },
      showTooltip(index) {
        const vote = this.histogramData[index];
        const percentage = vote.percentage;
        this.$set(this.tooltipText,index,`${percentage}%(${vote.count} votes)`)
      },
      hideTooltip() {
        this.tooltipText = [];
      },
    },
  };
  </script>
  
  <style scoped>

.ChartMain{
    padding-left: 10px;
}

  .global_rating {
    display: flex;
    align-items: center;
    padding: 10px 0;
  }
  
  .global_score {
    margin-left: 10px;
  }
  
  .number {
    font-size: 24px;
    font-weight: bold;
    color: var(--text);
  }
  
  .description {
    font-size: 14px;
    color: var(--text-grey);
    margin-left: 5px;
  }
  
  .grey {
    color: var(--text-grey);
  }
  
  .alarm {
    color: var(--main, #ff4d4f);
  }
  
  .star-rating-control {
    display: flex;
    align-items: center;
    margin-top: 5px;
  }
  
  .star-rating {
    font-size: 18px;
    margin: 0 2px;
    cursor: pointer;
    color: var(--text-grey);
  }
  
  .star-rating.rated {
    color: var(--main, #ffd700);
  }
  
  .rating-cancel a {
    font-size: 18px;
    margin-right: 5px;
    color: var(--text-grey);
    text-decoration: none;
  }
  
  .rating-cancel a:hover {
    color: var(--main, #ff4d4f);
  }
  
  .chartWrapper {
    margin-top: 10px;
    border-top: 0.1rem solid var(--border-grey);
    padding-top: 10px;
  }
  
  .chart_desc {
    margin-bottom: 5px;
  }
  
  .horizontalChart {
    display: flex;
    list-style: none;
    padding: 0px;
    margin-top:20px;
    margin-bottom: 0cqh;
    justify-content: space-between;
    width: 100%;
    height: 200px;
  }
  
  .horizontalText {
    margin:10px 0;
    top:0px;
    display: flex;
    list-style: none;
    padding: 0px;
    justify-content: space-between;
    width: 100%;
    height: 20px;
  }

  .horizontalText li {
    flex: 1;
    text-align:center;
    position: relative;
  }

  .horizontalChart li {
    flex: 1;
    text-align:center;
    position: relative;
  }
  
  .label {
    display: block;
    font-size: 12px;
    bottom: 0px;
    color: var(--text-grey);
  }
  
  .count {
    display: block;
    background: var(--bg-grey);
    width: 80%;
    margin: 0 auto;
    position: absolute;
    bottom: 5px;
    left: 50%;
    transform: translateX(-50%);
    transition: background 0.3s;
    font-size: 10px;
    color: var(--text-grey);
  }
  .count-text {
    margin: 0 auto;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    transition: background 0.3s;
    font-size: 10px;
    color: var(--text-grey);
  }
  
  .count:hover {
    background: var(--hover-grey);
  }
  
  .textTip:hover::after {
    content: attr(title);
    position: absolute;
    background: var(--bg);
    color: var(--text);
    padding: 5px;
    border-radius: 3px;
    border: 0.1rem solid var(--border-grey);
    font-size: 12px;
    top: -30px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    z-index: 10;
  }
  </style>