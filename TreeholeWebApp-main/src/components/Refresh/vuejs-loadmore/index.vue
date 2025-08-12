<template>
  <div class="vuejs-loadmore-wrap">
    <div ref="track" class="vuejs-refresh-track" :style="{
      transform: distance ? `translate3d(0, ${distance}px, 0)` : '',
      webkitTransform: distance ? `translate3d(0, ${distance}px, 0)` : '',
      transitionDuration: `${duration}ms`,
    }">

      <div class="vuejs-refresh-head" :style="headStyle">
        <img class="icon" :src="image_src" />
      </div>

      <slot></slot>

    </div>
  </div>
</template>

<script>
// Mixins
import { TouchMixin } from '../mixins/touch';
import { BindEventMixin } from '../mixins/bind-event';
import { TimeoutMixin } from '../mixins/timer';
import { preventDefault } from '../utils/event';
import { getScroller, getScrollTop } from '../utils/scroll';
import { throttle } from '../utils/throttle';
const TEXT_STATUS = ['pulling', 'loosing', 'refresh', 'success'];

export default {
  name: 'loadmore',

  mixins: [
    TouchMixin,
    BindEventMixin(function (bind) {
      if (!this.scroller) {
        this.scroller = getScroller(this.$el);
      }

      // scroll节流
      bind(this.scroller, 'scroll', throttle(this.checkSroll, 200));
    }),
    TimeoutMixin
  ],


  props: {
    onRefresh: Function,
    pullDistance: {
      type: [Number, String],
      default: 100
    },
    headHeight: {
      type: [Number, String],
      default: 100
    },
    animationDuration: {
      type: [Number, String],
      default: 200
    },
    // 上拉加载
    onLoadmore: Function,
    immediateCheck: {
      type: Boolean,
      default: false
    },
    loadOffset: {
      type: [Number, String],
      default: 50
    },
    finished: Boolean,
    error: Boolean,
  },

  data() {
    return {
      status: 'normal', // 下拉状态
      distance: 0, // 下拉距离
      duration: 0, // 动画时间
      scroller: null, // 滚动容器元素
      loadLoading: false, // loadmore loading
      image_src: ''
    };
  },

  mounted() {
    if (localStorage.getItem('user_school_label')) {
      this.image_src = require('../../../assets/loading-' + localStorage.getItem('user_school_label') + '.svg');
    } else {
      this.image_src = require('../../../assets/loading.svg');
    }
    // 绑定touch事件
    this.bindTouchEvent(this.$refs.track);
    // 获取$el最近一个父级可滚动容器元素
    this.scroller = getScroller(this.$el);

    // 是否立即检查
    if (this.immediateCheck) {
      this.checkSroll();
    }
  },

  computed: {
    touchable() {
      return (
        this.status !== 'refresh' && this.status !== 'success' && this.onRefresh
      );
    },
    headStyle() {
      return this.headHeight !== 50 ? { height: `${this.headHeight}px` } : {};
    },
    genStatus() {
      const { status } = this;
      const text = this[`${status}Text`];
      return TEXT_STATUS.indexOf(status) !== -1 ? text : '';
    }
  },

  methods: {
    checkPullStart(event) {
      // 父级滚动元素的滚动条在顶部位置
      this.ceiling = getScrollTop(this.scroller) === 0;
      if (this.ceiling) {
        this.duration = 0;
        this.touchStart(event);
      }
    },

    onTouchStart(event) {
      if (!this.touchable) {
        return;
      }
      this.checkPullStart(event);
    },

    onTouchMove(event) {
      if (!this.touchable) {
        return;
      }

      if (!this.ceiling) {
        // 滚动容器不在顶部回拉时，需触发touchStart
        this.checkPullStart(event);
      }
      this.touchMove(event);

      if (this.ceiling && this.deltaY >= 0 && this.direction === 'vertical') {
        // 阻止默认行为(如下拉网页也会默认下拉的行为)
        preventDefault(event);

        this.setStatus(this.ease(this.deltaY));
      }
    },

    onTouchEnd() {
      if (this.deltaY && this.touchable) {
        this.duration = this.animationDuration;
        if (this.status === 'loosing') {
          this.showRefreshTip();

          // ensure value change can be watched
          this.$nextTick(() => {
            this.onRefresh(this.refreshDone);
          });
        } else {
          this.setStatus(0);
        }
      }
    },

    ease(distance) {
      const pullDistance = +(this.pullDistance || this.headHeight);

      if (distance > pullDistance) {
        if (distance < pullDistance * 2) {
          distance = pullDistance + (distance - pullDistance) / 2;
        } else {
          distance = pullDistance * 1.5 + (distance - pullDistance * 2) / 4;
        }
      }

      return Math.round(distance);
    },

    setStatus(distance, isRefresh = false) {
      let status;
      if (isRefresh) {
        status = 'refresh';
      } else if (distance === 0) {
        status = 'normal';
      } else {
        status = distance < (this.pullDistance || this.headHeight) ? 'pulling' : 'loosing';
      }

      this.distance = distance;
      if (status !== this.status) {
        this.status = status;
      }
    },

    refreshDone() {
      this.timeout(() => this.setStatus(0), 500);
    },

    showRefreshTip() {
      this.setStatus(+this.headHeight, true);
    },

    showSuccessTip() {
      this.status = 'success';
      this.timeout(() => this.setStatus(0), 1000);
    },

    checkSroll() {
      this.$nextTick(() => {
        if (this.loadLoading || !this.onLoadmore || this.finished || this.error) {
          return;
        }

        const { scroller, loadOffset } = this;
        let scrollerRect;

        if (scroller.getBoundingClientRect) {
          scrollerRect = scroller.getBoundingClientRect();
        } else {
          scrollerRect = {
            top: 0,
            bottom: scroller.innerHeight
          };
        }

        const scrollerHeight = scrollerRect.bottom - scrollerRect.top;
        const placeholder = this.$refs.placeholder;
        if (!scrollerHeight || !placeholder) {
          return false;
        }

        const placeholderRect = placeholder.getBoundingClientRect();
        // 取绝对值，placeholderRect在scrollerRect容器的正负loadOffset区间则达到底部
        const bottomReached = Math.abs(placeholderRect.bottom - scrollerRect.bottom) <= loadOffset;

        if (bottomReached) {
          this.loadLoading = true;
          this.timeout(() => this.onLoadmore(this.loadmoreDone), 500);
        }
      });
    },

    clickErrorText() {
      this.$emit('update:error', false);
      this.loadLoading = true;
      this.timeout(() => this.onLoadmore(this.loadmoreDone), 500);
    },

    loadmoreDone() {
      this.loadLoading = false;
    }

  }
};
</script>

<style scoped>
.vuejs-loadmore-wrap {
  overflow: hidden;
}

.vuejs-refresh-track {
  position: relative;
  height: 100%;
  transition-property: transform;
  justify-content: center;
  align-items: center;
}

.vuejs-refresh-head {
  position: absolute;
  left: 0;
  width: 100%;
  overflow: hidden;
  text-align: center;
  transform: translateY(-100%);
  display: flex;
  justify-content: center;
  align-items: center;
  border-bottom: 0.1rem solid var(--border-grey);
}

.icon {
  width: 40px;
}

.container{
  border-bottom: 0.1rem solid var(--border-grey);
}
</style>