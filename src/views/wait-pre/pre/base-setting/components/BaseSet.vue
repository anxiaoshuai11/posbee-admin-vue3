<template>
  <div class="default-card p-40">
    <div class="color333 mb-20 font-weight-bolder">预约基础设置</div>
    <div class="d-flex align-items-center">
      <div class="mr-12 color333">在线预约功能开关</div>
      <b-form-checkbox
        :checked="baseFrom.onlinePreSwitch"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
    </div>
    <!--分割线-->
    <div class="line mb-40 mt-40"></div>
    <b-row>
      <!--预约短信验证-->
      <b-col lg="2" md="4" sm="12">
        <div class="d-flex align-items-center">
          <div class="mr-12 color333">预约短信验证</div>
          <b-form-checkbox
            :checked="baseFrom.onlinePreSwitch"
            name="check-button"
            switch
            inline
          >
          </b-form-checkbox>
        </div>
        <div class="color999 font-small-2 mt-12">*仅适用于客户预约界面</div>
      </b-col>
      <!--预约备注功能-->
      <b-col lg="2" md=4 sm="12">
        <div class="d-flex align-items-center">
          <div class="mr-12 color333">预约备注功能</div>
          <b-form-checkbox
            :checked="baseFrom.onlinePreSwitch"
            name="check-button"
            switch
            inline
          >
          </b-form-checkbox>
        </div>
        <div class="color999 font-small-2 mt-12">*仅适用于客户预约界面</div>
      </b-col>
    </b-row>
    <!--在等位列表页，提前多久展示临近的预约信息-->
    <div class="d-flex align-items-center mt-40">
      <div class="color333 mr-16">在等位列表页，提前多久展示临近的预约信息</div>
      <v-select
        style="width: 170px"
        v-model="preShow"
        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
        label="title"
        :options="preOption"
        :clearable="false"
      />
      <b-button class="w-95 ml-20"  variant="primary" @click="">保存</b-button>
    </div>
    <div class="mt-12 color999 font-small-2">*仅适用于门店IPad端</div>
    <!--每天一个手机号允许预约的次数-->
    <div class="d-flex align-items-center mt-40">
      <div class="color333 mr-16">每天一个手机号允许预约的次数</div>
      <AppendInput appendVal="次" placeholder="次数"></AppendInput>
      <b-button class="w-95 ml-20"  variant="primary" @click="">保存</b-button>
    </div>
    <div class="mt-12 color999 font-small-2">*仅适用于客户预约界面</div>
    <b-button class="w-95 mt-40"  variant="primary" @click="">保存</b-button>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import AppendInput from '@/components/AppendInput/AppendInput'

  export default {
    components: {
      vSelect,
      AppendInput
    },
    data() {

      return {
        baseFrom: {
          onlinePreSwitch: false,

        },
        preOption: [
          {title: '不展示'},
          {title: '15分钟'},
          {title: '30分钟'},
          {title: '60分钟'},
        ],
        preShow: {title: '不展示'}
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
