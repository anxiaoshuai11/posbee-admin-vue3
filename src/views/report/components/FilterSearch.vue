<template>
  <div class="filter-search">
    <el-form inline label-position="top">
      <el-form-item :label="$t('dayTime')" class="formItemNone">
        <ShortcutDatePicker ref="shortcutDatePicker" :shortValue="searchParams.shortValue" :date-picker.sync="searchParams.datePicker" :shortcuts="searchParams.shortcuts" />
      </el-form-item>
      <template v-for="(item, idx) in searchParams.normalInputList">
        <el-form-item :label="$t(item.label)" :key="idx" class="formItemNone">
          <el-input v-model="item.value" :placeholder="$t(item.placeholder)" />
        </el-form-item>
      </template>
      <el-form-item :label="$t('orderWay')" class="formItemNone">
        <el-select class="mb-16 w-full" v-model="searchParams.orderWay" multiple collapse-tags @change="changeOrderWay">
          <el-option v-for="item in orderWayList" :key="item.id" :label="item.label" :value="item.id"> </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('eatWay')" class="formItemNone">
        <el-select class="mb-16 w-full" v-model="searchParams.mealType" multiple collapse-tags @change="changeMealType">
          <el-option v-for="item in mealTypeOPtions" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </el-form-item>
      <el-form-item class="search-box">
        <!--查询-->
        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-24" @click="$emit('search')">
          {{ $t('query') }}
        </b-button>
        <!--重置-->
        <b-button class="resetBtn cancel-btn ml-16 px-24" @click="$emit('reset')" variant="outline-primary">
          {{ $t('reset') }}
        </b-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
export default {
  /*
        searchParams : {
             shortValue : 0  //时间左侧索引，
             shortcuts: []//时间左侧select内容
             datePicker : 0  //时间右侧，
             orderWay : ['']  //点餐渠道
             mealType : ['']  //就餐方式
             normalInputList： [] //输入框列表
        }
        */
  props: {
    searchParams: {
      type: Object,
      default: {}
    }
  },
  components: {
    ShortcutDatePicker
  },
  computed() {},
  data() {
    return {
      //就餐方式 orderType
      mealTypeOPtions: [
        { label: this.$t('all'), value: '' },
        { label: this.$t('dine'), value: '1' }, // 堂食
        { label: this.$t('delivery'), value: '2' }, // 自营外卖
        { label: this.$t('pickup'), value: '3' }, // 门店自提
        { label: this.$t('carPickUp'), value: '4' } // 车道自提
      ],
      // 点餐渠道
      orderWayList: [
        { id: '', label: this.$t('all'), name: this.$t('all'), disabled: false },
        { id: 1, label: this.$t('onlineOrder'), name: this.$t('onlineOrder'), disabled: false },
        { id: 2, label: 'POS', name: 'POS', disabled: false },
        { id: 3, label: 'Kiosk', name: 'Kiosk', disabled: false }
      ]
    };
  },
  methods: {
    changeMealType(val) {
      this.searchParams.mealType = val[val.length - 1] ? this.searchParams.mealType.filter(item => item) : [''];
    },
    changeOrderWay(val) {
      this.searchParams.orderWay = val[val.length - 1] ? this.searchParams.orderWay.filter(item => item) : [''];
    }
  }
};
</script>
<style scoped lang="scss">
.filter-search {
  padding: 0 40px;
}
.formItemNone {
  margin-bottom: 0 !important;
  ::v-deep .el-form-item__label {
    padding: 0 !important;
    margin-bottom: 0 !important;
  }
}
.search-box {
  margin-top: 37px;
}
</style>
