<template>
  <div class="picker d-flex align-items-center mt-40">
    <div class="numInputWrapper">
      <input
        v-model="hour"
        type="tel"
        step="5"
        min="0"
        max="59"
        maxlength="2"
        tabindex="-1"
        onkeyup="value = value.replace(/[^\d]/g, '')"
        aria-label="Hour"/>
      <div class="arrowWrp">
        <div class="up">
          <div class="up-icon"></div>
        </div>
        <div class="down">
          <div class="down-icon"></div>
        </div>
      </div>
    </div>
    <div class="separator">:</div>
    <div class="numInputWrapper">
      <input
        type="tel"
        step="5"
        min="0"
        max="59"
        maxlength="2"
        tabindex="-1"
        onkeyup="value = value.replace(/[^\d]/g, '')"
        aria-label="Minute"/>
      <div class="arrowWrp">
        <div class="up">
          <div class="up-icon"></div>
        </div>
        <div class="down">
          <div class="down-icon"></div>
        </div>
      </div>
    </div>
    <div class="ampmWrp d-flex align-items-center justify-content-center" @click="toggleAMPM">
      <span>{{ampm}}</span>
    </div>
  </div>
</template>

<script>

  export default {
    data() {
      return {
        hour: '08',
        Minute: '00',
        ampm: 'AM'
      }
    },
    methods: {
      // checkOnlyInputInteger(row,index,type){
      //   const t = row[index].charAt(0);
      //   if(t =='0' && !type) row[index] = row[index].substr(1,row[index].length);
      //   row[index] =  row[index].replace(/[^0-9]/g,'');
      // }
      toggleAMPM() {
        this.ampm = this.ampm === 'AM' ? 'PM' : 'AM'
      }
    }
  }

</script>

<style lang="scss" scoped>
  .picker{
    width: 300px;
    height: 42px;
    border: 1px solid #d8d6de;
    border-radius: 0.35rem;
    .numInputWrapper{
      width: 40%;
      height: 100%;
      position: relative;
      &:hover .arrowWrp{
        display: block;
      }
    }
    input{
      width: 100%;
      height: 100%;
      border: none;
      outline:none;
      background:none;
      text-align: center;
      caret-color: #6e6b7b;
    }
    .separator{
      height: 100%;
      color: #393939;
      font-weight: bold;
      display: flex;
      align-items: center;
    }
    .arrowUp:after {
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
    }
    .ampmWrp{
      width: 4rem;
      height: 100%;
      cursor: pointer;
      span{
        color: #393939;
      }
    }
  }

  .picker input:focus .numInput{
    border: none;
  }
  .arrowWrp{
    width: 1rem;
    height: 40px;
    position: absolute;
    top: 0;
    right: 0;
    border-left: 1px solid rgba(57,57,57,0.15);
    border-right: 1px solid rgba(57,57,57,0.15);
    display: none;
    div{
      width: 100%;
      height: 50%;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-content: center;
    }
    div:hover{
      background-color: rgba(0,0,0,0.1);
    }
     .up{
       width: 100%;
       height: 50%;
       border-bottom: 1px solid rgba(57,57,57,0.15);
       display: flex;
       justify-content: center;
       align-content: center;

       &-icon{
         display: block;
         content: '';
         width: 0;
         height: 0;
         border-left: 4px solid transparent;
         border-right: 4px solid transparent;
         border-bottom: 4px solid rgba(57,57,57,0.6);
         margin: auto;
       }
     }
    .down{
      width: 100%;
      height: 50%;
      &-icon{
        display: block;
        content: '';
        width: 0;
        height: 0;
        border-left: 4px solid transparent;
        border-right: 4px solid transparent;
        border-top: 4px solid rgba(57,57,57,0.6);
        margin: auto;
      }
    }
  }
</style>
