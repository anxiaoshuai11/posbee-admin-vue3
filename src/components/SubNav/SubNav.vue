<template>
  <div class="navWrp">
    <!-- <div class="line"></div> -->
    <div class="contentWrp">
      <div v-for="(obj, index) in menusArr" :key="index">
        <div
          v-if="!obj.children"
          class="d-flex align-items-center"
          @click="changeMenuFun(obj)"
        >
          <div class="itemWrp" :class="obj.active ? 'item-active' : ''">
            {{ obj.label }}
          </div>
          <div v-if="obj.children" class="ml-8">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 9L12 15L18 9"
                stroke="#999999"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>
        <AppCollapse v-if="obj.children">
          <AppCollapseItem isVisible @visible="visibleChange">
            <template slot="header">
              <div class="d-flex align-items-center">
                <div class="itemWrp">{{ obj.label }}</div>
                <div
                  v-if="obj.children"
                  class="ml-8 cursor-pointer user-select-none"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6 9L12 15L18 9"
                      stroke="#999999"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </template>
            <div
              class="childrenWrp"
              :class="child.active ? 'item-active' : ''"
              :key="i"
              @click="childrenClickFun(obj, index, child)"
              v-for="(child, i) in obj.children"
            >
              {{ child.label }}
            </div>
          </AppCollapseItem>
        </AppCollapse>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from "vuex";
export default {
  props: {
    menus: {
      type: Array,
      default: () => [],
    },
    //右侧容器的id，用于控制滚动
    scrollContainerId: {
      type: String,
      default: "",
    },
    positionId: {
      type: String,
      default: "",
    },
    //阈值
    thresholdValue: {
      type: [String, Number],
      default: 100,
    },
  },
  data() {
    return {
      menusArr: [],
      isClick: false,
    };
  },
  computed: {
    ...mapState("user", ["switchPermission"]),
  },
  watch: {
    menus: {
      handler(newVal) {
        if (newVal.length) {
          this.menusArr = newVal.map((item, index) => {
            item.active = index === 0;
            if (item.label === "Waitlist") {
                window.console.log("Waitlist", item);
              if (this.switchPermission.waitList) {
                item.label = `${item.label}(upopened)`;
              }
            }
            if (item.label === "Reservation") {
              if (this.switchPermission.reservation) {
                item.label = `${item.label}(upopened)`;
              }
            }
            item.label = this.$t(`${item.label}`);

            if (item.children?.length) {
              item.children?.map((child) => {
                child.active = false;
                child.label = this.$t(`${child.label}`);
                return child;
              });
            }
            return item;
          });
        }
      },
      immediate: true,
    },
    positionId(newVal) {
      if (this.isClick) {
        return;
      }
      this.debounceFun(() => {
        this.menusArr = this.menusArr.map((item) => {
          item.active = item.type === newVal;

          if (!item.active && item.children?.length) {
            item.children = item.children.map((child) => {
              child.active = child.type === newVal;
              return child;
            });
          }
          return item;
        });
      }, 50)();
    },
    scrollContainerId: {
      handler(newVal) {
        this.$nextTick(() => {
          //滚动list的容器
          this.containerEle = document.getElementById(this.scrollContainerId);
        });
      },
      immediate: true,
    },
  },
  methods: {
    changeMenuFun(obj) {
      this.isClick = true;
      //滚动list的容器
      this.menusArr = this.menusArr.map((item) => {
        item.active = item.type === obj.type;

        item.children?.map((child) => {
          child.active = false;
          return child;
        });
        if (item.type === obj.type) {
          let ele = document.getElementById(obj.type);
          ele &&
            this.containerEle.scrollTo({
              top: ele.offsetTop - Number(this.thresholdValue),
              behavior: "smooth",
            });
          setTimeout(() => {
            this.isClick = false;
          }, 500);
        }
        return item;
      });
    },
    //回到顶部
    toPageTopFun() {
      let containerEle = document.getElementById(this.scrollContainerId);
      containerEle.scrollTo({ top: 0, behavior: "smooth" });
    },
    //滚动到指定的节点type为对应节点的id
    toPageNodeFun(type) {
      let ele = document.getElementById(type);
      ele &&
        this.containerEle.scrollTo({
          top: ele.offsetTop - Number(this.thresholdValue),
          behavior: "smooth",
        });
    },
    visibleChange() {},
    childrenClickFun(obj, index, child) {
      this.isClick = true;

      this.menusArr = this.menusArr.map((item) => {
        item.active = false;
        return item;
      });

      obj.children = obj.children.map((item) => {
        item.active = item.type === child.type;
        if (item.type === child.type) {
          let ele = document.getElementById(child.type);
          ele &&
            this.containerEle.scrollTo({
              top: ele.offsetTop - Number(this.thresholdValue),
              behavior: "smooth",
            });

          setTimeout(() => {
            this.isClick = false;
          }, 500);
        }
        return item;
      });
      this.$set(this.menusArr, index, obj);
    },
  },
};
</script>

<style lang="scss" scoped>
.navWrp {
  display: flex;
  height: fit-content;
  justify-content: flex-start;

  .contentWrp {
    min-width: 164px;
    height: fit-content;
    padding-left: 20px;
    box-sizing: border-box;
    border-left: 1px solid #e6e6e6;
    .itemWrp {
      /*height: 32px;*/
      padding: 16px 0;
      font-weight: 400;
      font-size: 16px;
      line-height: 24px;
      color: #333333;
      cursor: pointer;
      position: relative;
      white-space: pre-wrap;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .childrenWrp {
      padding: 16px 0 16px 12px;
      font-weight: 400;
      line-height: 24px;
      cursor: pointer;
      position: relative;
      color: #666666;
    }
    .item-active {
      color: #695aff;
      font-weight: bold;
      &::before {
        content: "";
        display: block;
        width: 2px;
        height: 52px;
        background-color: #695aff;
        position: absolute;
        top: 0;
        left: -22px;
      }
    }
  }
}
</style>
