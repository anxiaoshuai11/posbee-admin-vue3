<template>
  <!--高级配置-->
  <div class="default-card mt-12">
    <div class="color333 font-weight-bolder font-medium-4 p-40">高级配置</div>
    <div class="line"></div>
    <div class="p-40">
      <LineTitle title="库存" class="mb-20" id="mealInventory"></LineTitle>
      <b-form-radio
        class="mb-20"
        v-for="item in inheritNumOptions"
        v-model="inheritNumValue"
        name="inherit-num-radios"
        :value="item.value"
      >
        <div>{{item.text}}</div>
        <b-form-input
          v-show="item.value === 2 && inheritNumValue === 2"
          class="w-160 mt-20"
          v-model="inheritNum"
          placeholder="库存数量"/>
      </b-form-radio>
      <LineTitle title="条形码" class="mt-40 mb-20 mealAddPos" id="mealBarCode"></LineTitle>
      <b-form-input class="w-160" v-model="inheritNum" placeholder="0123456789"/>

      <LineTitle title="快捷键（方便服务员点餐）" class="mt-40 mb-20 mealAddPos" id="mealShortcutKey"></LineTitle>
      <b-form-input class="w-160" v-model="barCode" placeholder="非必填，输入纯数字"/>

      <LineTitle title="打折" class="mt-40 mb-20" id="mealDiscount"></LineTitle>
      <div class="d-flex">
        <b-form-radio
          class="mr-40"
          v-for="item in discountOptions"
          v-model="discount"
          name="discount-radios"
          :value="item.value"
          :key="item.value"
        >
          {{item.text}}
        </b-form-radio>
      </div>

      <LineTitle title="销售分类" class="mt-40 mb-20 mealAddPos" id="mealSales"></LineTitle>
      <div>继承父级销售设置</div>
      <b-form-radio
        class="mt-20"
        v-for="(item, index) in options"
        v-model="salesValue"
        name="sales-radios"
        :value="item.value"
        :key="index + 'mealS'"
      >
        <div class="d-flex">
          <span>{{item.text}}</span>
          <div v-show="item.value === 1" id="sales-tip" class="popover-icon ml-8"></div>
        </div>
      </b-form-radio>
      <v-select
        class="mt-24 w-200"
        v-show="salesValue === 2"
        v-model="selectInherit"
        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
        label="text"
        :options="independenceOptions"
        placeholder="请选择销售分类"
      />

      <LineTitle title="打印相关" class="mt-40 mb-20 mealAddPos" id="mealPrintSetting"></LineTitle>
      <div class="font-medium-1">继承父级隐藏口味加料库选项设置</div>
      <b-form-radio
        class="mt-20"
        v-for="item in options"
        v-model="printValue"
        name="print-radios"
        :value="item.value"
        :key="item.value + 'mealP'"
      >
        <div class="d-flex">
          <span>{{item.text}}</span>
          <div v-show="item.value === 1" id="print-tip" class="popover-icon ml-8"></div>
        </div>
      </b-form-radio>
      <b-row class="mt-20" v-show="printValue === 2">
        <b-col lg="6" md="6" sm="12" class="bgFAFAFF py-20 px-28">
          <div>隐藏口味加料库选项的价格</div>
          <b-form-radio
            class="mt-20"
            v-for="item in hidePrintOptions"
            v-model="hidePrintValue"
            name="print-indep-radios"
            :value="item.value"
            :key="item.value"
          >
            {{item.text}}
          </b-form-radio>
        </b-col>
      </b-row>

      <div class="mt-40 font-medium-1">后厨打印机，继承打印机设置</div>
      <b-form-radio
        class="mt-20"
        v-for="item in kitchenPrintOptions"
        v-model="kitchenPrint"
        name="kitchen-print-radios"
        :value="item.value"
        :key="item.value"
      >
        <div class="d-flex">
          <span>{{item.text}}</span>
          <div v-show="item.value === 1" id="kitchen-print-tip" class="popover-icon ml-8"></div>
        </div>
      </b-form-radio>
      <b-row class="mt-20" v-show="kitchenPrint === 2">
        <b-col lg="6" md="6" sm="12" class="bgFAFAFF py-20 px-28">
          <div>选择选项后，点餐订单从此分组下选择商品，则将会在以下的打印机票据中打印出对应餐品。</div>
          <b-form-checkbox
            class="mt-20"
            v-for="item in kitchenCheckBox"
            v-model="kitchenSelected"
            :value="item.value"
          >
            {{item.text}}
          </b-form-checkbox>
        </b-col>
      </b-row>
    </div>

    <b-popover
      target="sales-tip"
      triggers="hover"
      placement="top"
    >
      <span>该餐品关联了2个分组及对应的配置：DRINKS/Wine/Bottle/Red Wine（FOOD）；DRINKS/Wine/Bottle/Red Wine（DRINKS）。</span>
    </b-popover>
    <b-popover
      target="print-tip"
      triggers="hover"
      placement="top"
    >
      <span>该餐品关联了2个分组及对应的配置：DRINKS/Wine/Bottle/Red Wine（是的，隐藏起来不展示相关价格）；DRINKS/Wine/Bottle/Red Wine（不，不隐藏相关价格）。</span>
    </b-popover>
    <b-popover
      target="kitchen-print-tip"
      triggers="hover"
      placement="top"
    >
      <span>该餐品关联了2个分组及对应的配置：DRINKS/Wine/Bottle/Red Wine（选项1、选项3）；DRINKS/Wine/Bottle/Red Wine（无需打印）。</span>
    </b-popover>
  </div>
</template>

<script>

  export default {
    data() {
      //库存配置
      this.inheritNumOptions = [
        {text: '有货，不限库存', value: 1},
        {text: '有货，限库存', value: 2},
        {text: '缺货', value: 3}
      ]
      this.discountOptions = [
        {text: '支持打折', value: 1},
        {text: '不支持打折', value: 2},
      ]
      this.options = [
        {text: '是', value: 1},
        {text: '否，需要独立做配置', value: 2},
      ]
      //独立配置
      this.independenceOptions = [
        {text: '1111'},
        {text: '2221'},
        {text: '33333'},
      ]
      //打印相关配置
      this.hidePrintOptions = [
        {text: '是的，隐藏起来不展示相关价格', value: 1},
        {text: '不，不隐藏相关价格', value: 2}
      ]
      //后厨打印机，继承打印机设置
      this.kitchenPrintOptions = [
        {text: '是', value: 1},
        {text: '否，需要独立做配置', value: 2}
      ]
      return {
        inheritNumValue: 1,
        //库存数量
        inheritNum: '',
        //条形码
        barCode: '',
        //打折
        discount: 1,
        //独立配置
        selectInherit: '',
        //销售分类
        salesValue: 1,
        //打印相关配置
        printValue: 1,
        hidePrintValue: 1,
        //后厨打印
        kitchenPrint: 1,
        kitchenSelected: [],
        kitchenCheckBox: [
          {text: '选项一', value: 1},
          {text: '选项二', value: 2},
          {text: '选项三', value: 3},
          {text: '无需打印', value: 4},
        ]
      }
    }
  }

</script>

<style lang="scss" scoped>
  .w-160{
    width: 160px;
  }
  .w-fit{
    width: fit-content;
  }
  ::v-deep .custom-radio{
    margin-top: 20px;
  }
</style>
