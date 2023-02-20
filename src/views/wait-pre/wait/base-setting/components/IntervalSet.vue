<template>
  <div class="mt-2">
    <div class="interval d-flex align-items-center"
         :class="index > 0 ? 'mt-1' : ''"
         v-for="(item, index) in intervalArr"
         :key="index"
    >
      <div class="d-flex align-items-center">
        <!--分钟-->
        <b-input-group
          :append="$t('minutes')"
          class="input-group-merge w-112"
        >
          <!--时长-->
          <b-form-input type="number" v-model="item.start" :placeholder="$t('duration')"/>
        </b-input-group>
        <span class="ml-2 mr-2">—</span>
        <!--分钟-->
        <b-input-group
          :append="$t('minutes')"
          class="input-group-merge w-112"
        >
          <!--时长-->
          <b-form-input type="number" v-model="item.end" :placeholder="$t('duration')"/>
        </b-input-group>
      </div>
      <div class="interval--close ml-2 mr-0 ml-auto" @click="deleteIntervalBtn(index)">
        <feather-icon size="20" icon="XIcon"/>
      </div>
    </div>
    <b-button
      v-ripple.400="'rgba(113, 102, 240, 0.15)'"
      variant="flat-primary"
      class="mt-2 p-0"
      @click="addIntervalFun"
    >
      + {{$t('addTimeInterval')}}
    </b-button>
  </div>
</template>

<script>

  export default {
    props: {
      value: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return{
        intervalArr: []
      }
    },
    watch: {
      intervalArr: {
        handler(newVal) {
          this.$emit('input', newVal)
        },
        deep: true
      },
      value: {
        handler(newVal) {
          this.intervalArr = newVal
        },
        immediate: true
      }
    },
    methods: {
      checkFrom() {
        let error = {
          check: true,
          msg: ''
        }
        return new Promise((resolve, reject) => {
          if(this.intervalArr.length === 1) {
            return resolve(error)
          }
          let contrastArr = []
          let isError = this.intervalArr.some((item, index) => {
            if(index === 0) {
              contrastArr.push(item)
              return false
            }
            //查找是否有相同的对象
            let hasIndex = contrastArr.findIndex(obj => {
              if(item.start === obj.start && item.end === obj.end){
                //等位时长区间出现重复，请检查。
                error.msg = this.$t('durationIntervalRepeated')
                return true
              }
              return false
            })
            //有相同的对象
            if(hasIndex !== -1) {
              return true
            }else {
              contrastArr.push(item)
            }
          })
          error.check = !isError
          if(error.check) {
            resolve(error)
          }else {
            reject(error)
            this.$message.error(error.msg)
          }
        })
      },
      addIntervalFun() {
          this.intervalArr.push({start: 1, end: 20})
      },
      deleteIntervalBtn(index) {
        this.intervalArr = this.intervalArr.filter((item,i) => index !== i)
      },
    }
  }

</script>

<style lang="scss" scoped>
  .interval {
    width: 456px;
    padding: 17px 20px;
    background-color: #F5F5FA;
    border-radius: 4px;
    &--close{
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 2px solid #E6E6E6;
      background-color: #ffffff;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      &:hover{
        transform: scale(1.1);
      }
      img{
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
      }
    }
  }

  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
